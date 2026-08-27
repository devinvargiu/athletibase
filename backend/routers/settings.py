import os
import threading
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

import models
import scheduler as sched
import schemas
from auth import require_superadmin
from database import get_db

router = APIRouter(prefix="/settings", tags=["settings"])

_KEYS = ["backup_enabled", "backup_hour", "backup_retain_days", "audit_retain_days", "session_duration"]
_DEFAULTS = {
    "backup_enabled": "true",
    "backup_hour": "2",
    "backup_retain_days": "30",
    "audit_retain_days": "365",
    "session_duration": "8h",
}

_BRANDING_KEYS = [
    "app_name",
    "club_name",
    "club_subtitle",
    "club_sport",
    "club_primary_color",
    "club_secondary_color",
    "club_legal_name",
    "club_tax_code",
    "club_federation_code",
    "club_logo_url",
]


def _get_branding_defaults() -> dict:
    return {
        "app_name": os.getenv("APP_NAME", "AthletiBase"),
        "club_name": os.getenv("CLUB_NAME", "AthletiBase Sports"),
        "club_subtitle": os.getenv("CLUB_SUBTITLE", "Club & Athlete Manager"),
        "club_sport": os.getenv("CLUB_SPORT", "trophy"),
        "club_primary_color": os.getenv("CLUB_PRIMARY_COLOR", "#d90429"),
        "club_secondary_color": os.getenv("CLUB_SECONDARY_COLOR", "#2b2d42"),
        "club_legal_name": os.getenv("CLUB_LEGAL_NAME", "AthletiBase Sports A.S.D."),
        "club_tax_code": os.getenv("CLUB_TAX_CODE", ""),
        "club_federation_code": os.getenv("CLUB_FEDERATION_CODE", ""),
        "club_logo_url": os.getenv("CLUB_LOGO_URL", ""),
    }


def _read_all(db: Session) -> dict:
    rows = {r.key: r.value for r in db.query(models.SystemConfig).filter(models.SystemConfig.key.in_(_KEYS)).all()}
    return {k: rows.get(k, _DEFAULTS[k]) for k in _KEYS}


def _read_branding(db: Session) -> dict:
    defaults = _get_branding_defaults()
    rows = {r.key: r.value for r in db.query(models.SystemConfig).filter(models.SystemConfig.key.in_(_BRANDING_KEYS)).all()}
    return {k: rows.get(k, defaults[k]) for k in _BRANDING_KEYS}


@router.get("", response_model=schemas.SystemConfigOut)
def get_settings(db: Session = Depends(get_db), _=Depends(require_superadmin)):
    return _read_all(db)


@router.put("", response_model=schemas.SystemConfigOut)
def update_settings(
    body: schemas.SystemConfigUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_superadmin),
):
    updates = {
        "backup_enabled": str(body.backup_enabled).lower(),
        "backup_hour": str(body.backup_hour),
        "backup_retain_days": str(body.backup_retain_days),
        "audit_retain_days": str(body.audit_retain_days),
        "session_duration": body.session_duration,
    }
    now = datetime.utcnow()
    for key, value in updates.items():
        row = db.query(models.SystemConfig).filter(models.SystemConfig.key == key).first()
        if row:
            row.value = value
            row.updated_at = now
            row.updated_by = current_user.email
        else:
            db.add(models.SystemConfig(key=key, value=value, updated_at=now, updated_by=current_user.email))
    db.commit()
    sched.reschedule(db)
    return _read_all(db)


@router.get("/branding", response_model=schemas.ClubBrandingOut)
def get_club_branding(db: Session = Depends(get_db)):
    """Public endpoint: returns club branding and custom configuration for UI personalization."""
    return _read_branding(db)


@router.put("/branding", response_model=schemas.ClubBrandingOut)
def update_club_branding(
    body: schemas.ClubBrandingUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_superadmin),
):
    """Admin endpoint: allows Superadmin to customize club identity, logo, and colors."""
    updates = {
        "app_name": body.app_name or "AthletiBase",
        "club_name": body.club_name,
        "club_subtitle": body.club_subtitle or "",
        "club_sport": body.club_sport or "baseball",
        "club_primary_color": body.club_primary_color or "#d90429",
        "club_secondary_color": body.club_secondary_color or "#2b2d42",
        "club_legal_name": body.club_legal_name or "",
        "club_tax_code": body.club_tax_code or "",
        "club_federation_code": body.club_federation_code or "",
        "club_logo_url": body.club_logo_url or "",
    }
    now = datetime.utcnow()
    for key, value in updates.items():
        row = db.query(models.SystemConfig).filter(models.SystemConfig.key == key).first()
        if row:
            row.value = str(value)
            row.updated_at = now
            row.updated_by = current_user.email
        else:
            db.add(models.SystemConfig(key=key, value=str(value), updated_at=now, updated_by=current_user.email))
    db.commit()
    return _read_branding(db)


@router.post("/backup/trigger", status_code=202)
@router.post("/backup/trigger/", status_code=202)
def trigger_backup(_=Depends(require_superadmin)):
    threading.Thread(target=sched.run_backup, daemon=True).start()
    return {"message": "Backup started"}
