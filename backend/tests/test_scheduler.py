import os
import gzip
import pytest
import scheduler


def test_list_and_delete_backups(tmp_path, monkeypatch):
    """Test backup listing and file deletion."""
    test_backup_dir = str(tmp_path / "backups")
    os.makedirs(test_backup_dir, exist_ok=True)
    monkeypatch.setenv("BACKUP_DIR", test_backup_dir)

    # Create dummy backup file
    backup_file = os.path.join(test_backup_dir, "backup_2026-08-27_020000.sql.gz")
    with gzip.open(backup_file, "wb") as f:
        f.write(b"-- SQL DUMP")

    backups = scheduler.list_backups()
    assert len(backups) == 1
    assert backups[0]["filename"] == "backup_2026-08-27_020000.sql.gz"

    # Delete backup
    scheduler.delete_backup_file("backup_2026-08-27_020000.sql.gz")
    assert len(scheduler.list_backups()) == 0


def test_delete_backup_security_checks():
    """Test path traversal and extension security guards."""
    with pytest.raises(ValueError):
        scheduler.delete_backup_file("../secret.txt")

    with pytest.raises(ValueError):
        scheduler.delete_backup_file("backup.sql")  # missing .gz


def test_get_config_defaults(db_session):
    """Test fallback values in scheduler configuration."""
    enabled = scheduler._get_config(db_session, "backup_enabled")
    assert enabled == "true"
    hour = scheduler._get_config(db_session, "backup_hour")
    assert hour == "2"
