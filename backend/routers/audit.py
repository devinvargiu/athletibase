from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
import models
import schemas
from auth import require_permission
from database import get_db

router = APIRouter(prefix="/audit", tags=["audit"])


@router.get("", response_model=List[schemas.AuditLogOut])
def list_audit_logs(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("logs", "read")),
):
    return db.query(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).all()
