from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import audit_log
import models
import schemas
from auth import (
    require_permission,
    get_current_user,
    hash_password,
    verify_password,
    create_access_token,
    parse_duration,
)
from database import get_db

_DEFAULT_ADMIN = "admin@admin.it"

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me/preferences", response_model=schemas.UserPreferenceOut)
def get_my_preferences(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    prefs = db.query(models.UserPreference).filter(models.UserPreference.user_id == current_user.id).first()
    if not prefs:
        prefs = models.UserPreference(user_id=current_user.id)
        db.add(prefs)
        db.commit()
        db.refresh(prefs)
    return prefs


@router.put("/me/preferences", response_model=schemas.UserPreferenceOut)
def update_my_preferences(
    data: schemas.UserPreferenceUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    prefs = db.query(models.UserPreference).filter(models.UserPreference.user_id == current_user.id).first()
    if not prefs:
        prefs = models.UserPreference(user_id=current_user.id)
        db.add(prefs)
    prefs.language = data.language
    prefs.date_format = data.date_format
    prefs.time_format = data.time_format
    db.commit()
    db.refresh(prefs)
    return prefs


@router.post("/me/change-password", status_code=204)
def change_own_password(
    data: schemas.ChangePasswordIn,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    if not verify_password(data.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    current_user.hashed_password = hash_password(data.new_password)
    current_user.updated_at = datetime.now(timezone.utc)
    current_user.updated_by = current_user.email
    audit_log.write(db, current_user.email, "UPDATE", "user", current_user.id, current_user.email)
    db.commit()


@router.get("", response_model=List[schemas.UserOut])
def list_users(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("users", "read")),
):
    return db.query(models.User).order_by(models.User.email).all()


@router.post("", response_model=schemas.UserOut, status_code=201)
def create_user(
    data: schemas.UserCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("users", "create")),
):
    if db.query(models.User).filter(models.User.email == data.email).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    if not db.query(models.Role).filter(models.Role.id == data.role_id).first():
        raise HTTPException(status_code=404, detail="Role not found")
    user = models.User(
        email=data.email,
        hashed_password=hash_password(data.password),
        role_id=data.role_id,
        is_active=True,
        created_by=current_user.email,
    )
    db.add(user)
    db.flush()
    audit_log.write(db, current_user.email, "CREATE", "user", user.id, user.email)
    db.commit()
    db.refresh(user)
    return user


@router.put("/{user_id}", response_model=schemas.UserOut)
def update_user(
    user_id: int,
    data: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("users", "update")),
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.email == _DEFAULT_ADMIN:
        role = db.query(models.Role).filter(models.Role.id == data.role_id).first()
        if not role or role.name != "superadmin":
            raise HTTPException(status_code=400, detail="Cannot change role of the default admin user")
        if not data.is_active:
            raise HTTPException(status_code=400, detail="Cannot deactivate the default admin user")
    if db.query(models.User).filter(models.User.email == data.email, models.User.id != user_id).first():
        raise HTTPException(status_code=409, detail="Email already registered")
    if not db.query(models.Role).filter(models.Role.id == data.role_id).first():
        raise HTTPException(status_code=404, detail="Role not found")
    user.email = data.email
    user.role_id = data.role_id
    user.is_active = data.is_active
    user.updated_at = datetime.now(timezone.utc)
    user.updated_by = current_user.email
    if data.password:
        user.hashed_password = hash_password(data.password)
    audit_log.write(db, current_user.email, "UPDATE", "user", user.id, user.email)
    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", status_code=204)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("users", "delete")),
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.email == _DEFAULT_ADMIN:
        raise HTTPException(status_code=400, detail="Cannot delete the default admin user")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    label = user.email
    db.delete(user)
    audit_log.write(db, current_user.email, "DELETE", "user", user_id, label)
    db.commit()


@router.post("/{user_id}/impersonate", response_model=schemas.ImpersonateOut)
def impersonate_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # 1. No chaining: cannot impersonate if already impersonating
    if getattr(current_user, "impersonated_by", None):
        raise HTTPException(
            status_code=400,
            detail="Nested impersonation is not allowed. Exit current impersonation first.",
        )

    # 2. Cannot impersonate self
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="Cannot impersonate yourself")

    # 3. Find target user
    target = db.query(models.User).filter(models.User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if not target.is_active:
        raise HTTPException(status_code=400, detail="Cannot impersonate an inactive user")

    # 4. Strict Security Rule: NO ONE can ever impersonate a superadmin
    if target.role.name == "superadmin":
        raise HTTPException(
            status_code=403,
            detail="Impersonating a superadmin is strictly forbidden.",
        )

    # 5. Permission / Hierarchy check:
    # Superadmin can impersonate any non-superadmin active user.
    # Custom role can only impersonate if target.role_id is in current_user.role.can_impersonate_role_ids.
    is_superadmin = current_user.role.name == "superadmin"
    allowed_role_ids = current_user.role.can_impersonate_role_ids or []

    if not is_superadmin and target.role_id not in allowed_role_ids:
        raise HTTPException(
            status_code=403,
            detail="Your role is not authorized to impersonate this role in the hierarchy.",
        )

    # 6. Generate Impersonation Token
    cfg = db.query(models.SystemConfig).filter(models.SystemConfig.key == "session_duration").first()
    expire_minutes = parse_duration(cfg.value if cfg else "8h")

    token = create_access_token(
        {
            "sub": target.email,
            "role": target.role.name,
            "permissions": target.role.permissions or [],
            "impersonated_by": current_user.email,
        },
        expire_minutes=expire_minutes,
    )

    # 7. Audit log
    audit_log.write(
        db,
        current_user.email,
        "IMPERSONATE_START",
        "user",
        target.id,
        f"{target.email} ({target.role.name})",
    )
    db.commit()

    return schemas.ImpersonateOut(
        access_token=token,
        impersonated_by=current_user.email,
        target_email=target.email,
        target_role=target.role.name,
    )


@router.post("/me/impersonate-exit", status_code=204)
def exit_impersonation(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    impersonator = getattr(current_user, "impersonated_by", None)
    if impersonator:
        audit_log.write(
            db,
            impersonator,
            "IMPERSONATE_STOP",
            "user",
            current_user.id,
            f"Exited impersonation of {current_user.email}",
        )
        db.commit()

