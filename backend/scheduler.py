import gzip
import logging
import os
import subprocess
from datetime import datetime, timedelta

from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger

logger = logging.getLogger(__name__)

_scheduler = BackgroundScheduler(timezone="UTC")

_DEFAULTS = {
    "backup_enabled": "true",
    "backup_hour": "2",
    "backup_retain_days": "30",
    "audit_retain_days": "365",
}


def _get_config(db, key: str) -> str:
    from models import SystemConfig
    row = db.query(SystemConfig).filter(SystemConfig.key == key).first()
    return row.value if row else _DEFAULTS[key]


def _make_db():
    from database import SessionLocal
    return SessionLocal()


def list_backups() -> list[dict]:
    backup_dir = os.environ.get("BACKUP_DIR", "/app/backups")
    os.makedirs(backup_dir, exist_ok=True)
    items = []
    for fname in sorted(os.listdir(backup_dir), reverse=True):
        if fname.endswith(".sql.gz"):
            fpath = os.path.join(backup_dir, fname)
            if os.path.isfile(fpath):
                stat = os.stat(fpath)
                items.append({
                    "filename": fname,
                    "size_bytes": stat.st_size,
                    "created_at": datetime.utcfromtimestamp(stat.st_mtime).isoformat() + "Z",
                })
    return items


def delete_backup_file(filename: str):
    if ".." in filename or "/" in filename or "\\" in filename or not filename.endswith(".sql.gz"):
        raise ValueError("Invalid filename")
    backup_dir = os.environ.get("BACKUP_DIR", "/app/backups")
    fpath = os.path.join(backup_dir, filename)
    if not os.path.isfile(fpath):
        raise FileNotFoundError("Backup not found")
    os.remove(fpath)


def restore_backup_file(filename: str):
    if ".." in filename or "/" in filename or "\\" in filename or not filename.endswith(".sql.gz"):
        raise ValueError("Invalid filename")
    backup_dir = os.environ.get("BACKUP_DIR", "/app/backups")
    fpath = os.path.join(backup_dir, filename)
    if not os.path.isfile(fpath):
        raise FileNotFoundError("Backup not found")

    db_url = os.environ.get("DATABASE_URL", "")
    with gzip.open(fpath, "rb") as f:
        sql = f.read()

    # Terminate any other open backend connections holding locks
    terminate_sql = "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid();"
    wipe_sql = "DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT ALL ON SCHEMA public TO CURRENT_USER; GRANT ALL ON SCHEMA public TO public;"
    subprocess.run(["psql", db_url, "-c", f"{terminate_sql} {wipe_sql}"], check=True, timeout=60)

    res = subprocess.run(["psql", db_url], input=sql, capture_output=True, timeout=300)
    if res.returncode != 0:
        logger.error("Restore failed: %s", res.stderr.decode())
        raise RuntimeError(f"Restore failed: {res.stderr.decode()}")

    from database import engine
    engine.dispose()
    logger.info("Restore completed from %s", fpath)


def run_backup() -> dict | None:
    db = _make_db()
    try:
        retain_days = int(_get_config(db, "backup_retain_days"))
    finally:
        db.close()

    backup_dir = os.environ.get("BACKUP_DIR", "/app/backups")
    os.makedirs(backup_dir, exist_ok=True)

    db_url = os.environ.get("DATABASE_URL", "")
    filename = datetime.utcnow().strftime("backup_%Y%m%d_%H%M%S.sql.gz")
    path = os.path.join(backup_dir, filename)

    try:
        result = subprocess.run(
            ["pg_dump", db_url],
            capture_output=True,
            timeout=300,
        )
        if result.returncode != 0:
            logger.error("pg_dump failed: %s", result.stderr.decode())
            return None
        with gzip.open(path, "wb") as f:
            f.write(result.stdout)
        logger.info("Backup written to %s", path)
    except Exception as exc:
        logger.error("Backup failed: %s", exc)
        return None

    cutoff = datetime.utcnow() - timedelta(days=retain_days)
    for fname in os.listdir(backup_dir):
        fpath = os.path.join(backup_dir, fname)
        if os.path.isfile(fpath) and os.path.getmtime(fpath) < cutoff.timestamp():
            try:
                os.remove(fpath)
                logger.info("Removed old backup %s", fpath)
            except OSError as exc:
                logger.warning("Could not remove %s: %s", fpath, exc)

    stat = os.stat(path)
    return {
        "filename": filename,
        "size_bytes": stat.st_size,
        "created_at": datetime.utcfromtimestamp(stat.st_mtime).isoformat() + "Z",
    }


def run_audit_cleanup():
    from models import AuditLog
    db = _make_db()
    try:
        retain_days = int(_get_config(db, "audit_retain_days"))
        cutoff = datetime.utcnow() - timedelta(days=retain_days)
        deleted = db.query(AuditLog).filter(AuditLog.timestamp < cutoff).delete()
        db.commit()
        logger.info("Audit cleanup: removed %d rows older than %d days", deleted, retain_days)
    except Exception as exc:
        logger.error("Audit cleanup failed: %s", exc)
    finally:
        db.close()


def reschedule(db=None):
    own_db = db is None
    if own_db:
        db = _make_db()
    try:
        enabled = _get_config(db, "backup_enabled") == "true"
        hour = int(_get_config(db, "backup_hour"))
    finally:
        if own_db:
            db.close()

    if _scheduler.get_job("backup"):
        _scheduler.remove_job("backup")
    if _scheduler.get_job("audit_cleanup"):
        _scheduler.remove_job("audit_cleanup")

    if enabled:
        _scheduler.add_job(
            run_backup,
            CronTrigger(hour=hour, minute=0),
            id="backup",
        )
        logger.info("Backup job scheduled at hour %d UTC", hour)

    _scheduler.add_job(
        run_audit_cleanup,
        CronTrigger(hour=3, minute=15),
        id="audit_cleanup",
    )


def start():
    reschedule()
    if not _scheduler.running:
        _scheduler.start()
        logger.info("Scheduler started")


def stop():
    if _scheduler.running:
        _scheduler.shutdown(wait=False)
        logger.info("Scheduler stopped")
