from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import audit_log
import models
import schemas
from auth import require_permission
from database import get_db

router = APIRouter(prefix="/roles", tags=["roles"])


@router.get("", response_model=List[schemas.RoleOut])
def list_roles(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("roles", "read")),
):
    return db.query(models.Role).order_by(models.Role.name).all()


@router.post("", response_model=schemas.RoleOut, status_code=201)
def create_role(
    data: schemas.RoleCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("roles", "create")),
):
    if db.query(models.Role).filter(models.Role.name == data.name).first():
        raise HTTPException(status_code=409, detail="Role name already exists")

    # Security check: Cannot allow impersonation of superadmin
    superadmin_role = db.query(models.Role).filter(models.Role.name == "superadmin").first()
    if superadmin_role and superadmin_role.id in (data.can_impersonate_role_ids or []):
        raise HTTPException(status_code=400, detail="Cannot grant impersonation rights for superadmin role")

    role = models.Role(
        name=data.name,
        is_system=False,
        permissions=data.permissions,
        can_impersonate_role_ids=data.can_impersonate_role_ids or [],
    )
    db.add(role)
    db.flush()
    audit_log.write(db, current_user.email, "CREATE", "role", role.id, role.name)
    db.commit()
    db.refresh(role)
    return role


@router.put("/{role_id}", response_model=schemas.RoleOut)
def update_role(
    role_id: int,
    data: schemas.RoleUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("roles", "create")),
):
    role = db.query(models.Role).filter(models.Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    if role.is_system:
        raise HTTPException(status_code=400, detail="System roles cannot be modified")

    if data.can_impersonate_role_ids is not None:
        superadmin_role = db.query(models.Role).filter(models.Role.name == "superadmin").first()
        if superadmin_role and superadmin_role.id in data.can_impersonate_role_ids:
            raise HTTPException(status_code=400, detail="Cannot grant impersonation rights for superadmin role")
        if role_id in data.can_impersonate_role_ids:
            raise HTTPException(status_code=400, detail="A role cannot impersonate itself")
        role.can_impersonate_role_ids = data.can_impersonate_role_ids

    if data.name is not None and data.name != role.name:
        existing = db.query(models.Role).filter(models.Role.name == data.name).first()
        if existing and existing.id != role_id:
            raise HTTPException(status_code=409, detail="Role name already exists")
        role.name = data.name

    if data.permissions is not None:
        role.permissions = data.permissions

    audit_log.write(db, current_user.email, "UPDATE", "role", role.id, role.name)
    db.commit()
    db.refresh(role)
    return role


@router.delete("/{role_id}", status_code=204)
def delete_role(
    role_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("roles", "delete")),
):
    role = db.query(models.Role).filter(models.Role.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    if role.is_system:
        raise HTTPException(status_code=400, detail="System roles cannot be deleted")
    if db.query(models.User).filter(models.User.role_id == role_id).count():
        raise HTTPException(status_code=409, detail="Role is assigned to one or more users")
    label = role.name
    db.delete(role)
    audit_log.write(db, current_user.email, "DELETE", "role", role_id, label)
    db.commit()
