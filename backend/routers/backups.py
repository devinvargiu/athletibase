import os
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

import audit_log
from auth import require_superadmin
from database import get_db
import scheduler as sched

router = APIRouter(prefix="/backups", tags=["backups"])


@router.get("", response_model=list[dict])
@router.get("/", response_model=list[dict])
def get_backups(_=Depends(require_superadmin)):
    try:
        return sched.list_backups()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Impossibile leggere l'elenco dei backup: {str(exc)}",
        )


@router.post("", status_code=status.HTTP_201_CREATED)
@router.post("/", status_code=status.HTTP_201_CREATED)
@router.post("/trigger", status_code=status.HTTP_201_CREATED)
def create_backup(
    current_user=Depends(require_superadmin),
    db: Session = Depends(get_db),
):
    try:
        item = sched.run_backup()
        if not item:
            raise RuntimeError("Creazione backup fallita")
        audit_log.write(db, current_user.email, "create", "backup", None, item["filename"])
        db.commit()
        return item
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Errore durante la creazione del backup: {str(exc)}",
        )


@router.delete("/{filename}", status_code=status.HTTP_200_OK)
def delete_backup(
    filename: str,
    current_user=Depends(require_superadmin),
    db: Session = Depends(get_db),
):
    try:
        sched.delete_backup_file(filename)
        audit_log.write(db, current_user.email, "delete", "backup", None, filename)
        db.commit()
        return {"message": f"Backup {filename} eliminato con successo"}
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"File di backup {filename} non trovato",
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Errore durante l'eliminazione: {str(exc)}",
        )


@router.post("/{filename}/restore", status_code=status.HTTP_200_OK)
def restore_backup(
    filename: str,
    current_user=Depends(require_superadmin),
):
    try:
        sched.restore_backup_file(filename)
        # Re-open session since schema was recreated
        new_db = sched._make_db()
        try:
            audit_log.write(new_db, current_user.email, "restore", "backup", None, filename)
            new_db.commit()
        finally:
            new_db.close()
        return {"message": f"Database ripristinato con successo dal backup {filename}"}
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"File di backup {filename} non trovato",
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Errore durante il ripristino: {str(exc)}",
        )


@router.get("/{filename}/download")
def download_backup(
    filename: str,
    _=Depends(require_superadmin),
):
    if ".." in filename or "/" in filename or "\\" in filename or not filename.endswith(".sql.gz"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Nome file non valido",
        )
    backup_dir = os.environ.get("BACKUP_DIR", "/app/backups")
    path = os.path.join(backup_dir, filename)
    if not os.path.isfile(path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File di backup non trovato",
        )
    return FileResponse(
        path=path,
        filename=filename,
        media_type="application/gzip",
    )
