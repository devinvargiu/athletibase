from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List
import models
import schemas
from auth import require_permission
from database import get_db

router = APIRouter(prefix="/groups", tags=["groups"])


def _age(dob: date) -> int:
    today = date.today()
    return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))


def _apply_rule(member: models.Member, rule: models.GroupRule) -> bool:
    field = rule.field
    op = rule.operator
    val = rule.value
    val2 = rule.value2

    if field == "association_role":
        mv = member.association_role or ""
        if op == "eq":  return mv == val
        if op == "neq": return mv != val
        if op == "in":  return mv in [v.strip() for v in val.split(",") if v.strip()]

    elif field == "age":
        if not member.date_of_birth:
            return False
        age = _age(member.date_of_birth)
        try:
            n = int(val)
        except (ValueError, TypeError):
            return False
        if op == "lt":  return age < n
        if op == "lte": return age <= n
        if op == "gt":  return age > n
        if op == "gte": return age >= n
        if op == "between":
            try:
                n2 = int(val2)
            except (ValueError, TypeError):
                return False
            return n <= age <= n2

    elif field == "membership_fee_expiry":
        today = date.today()
        if op == "expired":
            return member.membership_fee_expiry is None or member.membership_fee_expiry < today
        if not member.membership_fee_expiry:
            return False
        try:
            d = date.fromisoformat(val)
        except (ValueError, TypeError):
            return False
        if op == "before": return member.membership_fee_expiry < d
        if op == "after":  return member.membership_fee_expiry > d

    elif field == "is_registered":
        if op == "eq":
            return member.is_registered == (val.lower() == "true")

    elif field == "kit_size":
        mv = member.kit_size or ""
        if op == "eq": return mv == val
        if op == "in": return mv in [v.strip() for v in val.split(",") if v.strip()]

    elif field == "jersey_number":
        if member.jersey_number is None:
            return False
        try:
            n = int(val)
        except (ValueError, TypeError):
            return False
        if op == "eq":  return member.jersey_number == n
        if op == "lt":  return member.jersey_number < n
        if op == "lte": return member.jersey_number <= n
        if op == "gt":  return member.jersey_number > n
        if op == "gte": return member.jersey_number >= n

    return False


def _matches(member: models.Member, group: models.Group) -> bool:
    if not group.rules:
        return True
    results = [_apply_rule(member, r) for r in group.rules]
    return any(results) if group.logic == "OR" else all(results)


@router.get("", response_model=List[schemas.GroupOut])
def list_groups(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "read")),
):
    groups = db.query(models.Group).options(joinedload(models.Group.rules)).all()
    members = db.query(models.Member).all()
    result = []
    for g in groups:
        out = schemas.GroupOut.model_validate(g)
        out.member_count = sum(1 for m in members if _matches(m, g))
        result.append(out)
    return result


@router.post("", response_model=schemas.GroupOut, status_code=201)
def create_group(
    data: schemas.GroupCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("members", "create")),
):
    g = models.Group(
        name=data.name,
        description=data.description,
        color=data.color,
        logic=data.logic,
        created_by=current_user.email,
    )
    db.add(g)
    db.flush()
    for r in data.rules:
        db.add(models.GroupRule(**r.model_dump(), group_id=g.id))
    db.commit()
    db.refresh(g)
    return g


@router.get("/{group_id}", response_model=schemas.GroupOut)
def get_group(
    group_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "read")),
):
    g = (
        db.query(models.Group)
        .options(joinedload(models.Group.rules))
        .filter(models.Group.id == group_id)
        .first()
    )
    if not g:
        raise HTTPException(status_code=404, detail="Group not found")
    return g


@router.put("/{group_id}", response_model=schemas.GroupOut)
def update_group(
    group_id: int,
    data: schemas.GroupUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("members", "update")),
):
    g = (
        db.query(models.Group)
        .options(joinedload(models.Group.rules))
        .filter(models.Group.id == group_id)
        .first()
    )
    if not g:
        raise HTTPException(status_code=404, detail="Group not found")
    g.name = data.name
    g.description = data.description
    g.color = data.color
    g.logic = data.logic
    db.query(models.GroupRule).filter(models.GroupRule.group_id == g.id).delete()
    for r in data.rules:
        db.add(models.GroupRule(**r.model_dump(), group_id=g.id))
    db.commit()
    db.refresh(g)
    return g


@router.delete("/{group_id}", status_code=204)
def delete_group(
    group_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "delete")),
):
    g = db.query(models.Group).filter(models.Group.id == group_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Group not found")
    db.delete(g)
    db.commit()


@router.get("/{group_id}/members", response_model=List[schemas.MemberOut])
def get_group_members(
    group_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "read")),
):
    g = (
        db.query(models.Group)
        .options(joinedload(models.Group.rules))
        .filter(models.Group.id == group_id)
        .first()
    )
    if not g:
        raise HTTPException(status_code=404, detail="Group not found")
    members = (
        db.query(models.Member)
        .options(joinedload(models.Member.parents))
        .all()
    )
    matched = [m for m in members if _matches(m, g)]
    return sorted(matched, key=lambda m: (m.last_name or "", m.first_name or ""))
