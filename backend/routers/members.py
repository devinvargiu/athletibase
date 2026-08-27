from datetime import date, datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List
import audit_log
import models
import schemas
from auth import require_permission
from database import get_db

router = APIRouter(prefix="/members", tags=["members"])

# Mirrors STAFF_ROLES in frontend/src/pages/MembersListPage.tsx — keep in sync
STAFF_ROLES = {"coach", "manager", "companion", "board_member", "supporter"}


def _sync_parents(db: Session, member_id: int, parents_data: list) -> None:
    db.query(models.MemberParent).filter(models.MemberParent.member_id == member_id).delete()
    for p in parents_data:
        db.add(models.MemberParent(**p.model_dump(), member_id=member_id))


@router.get("", response_model=List[schemas.MemberOut])
def list_members(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "read")),
):
    members = (
        db.query(models.Member)
        .options(joinedload(models.Member.parents))
        .all()
    )
    # Sorting must happen in Python because first_name/last_name are encrypted
    return sorted(members, key=lambda m: (m.last_name or "", m.first_name or ""))


@router.post("", response_model=schemas.MemberOut, status_code=201)
def create_member(
    member: schemas.MemberCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("members", "create")),
):
    parents_data = member.parents
    member_data = member.model_dump(exclude={"parents"})

    db_member = models.Member(**member_data, created_by=current_user.email)
    db.add(db_member)
    db.flush()

    _sync_parents(db, db_member.id, parents_data)
    audit_log.write(db, current_user.email, "CREATE", "member", db_member.id,
                    f"{db_member.first_name} {db_member.last_name}")
    db.commit()
    db.refresh(db_member)
    return db_member


@router.post("/batch", response_model=schemas.BatchMemberImportResult, status_code=201)
def batch_create_members(
    members_list: List[schemas.MemberCreate],
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("members", "create")),
):
    imported_count = 0
    errors = []
    for idx, member in enumerate(members_list):
        try:
            parents_data = member.parents
            member_data = member.model_dump(exclude={"parents"})

            db_member = models.Member(**member_data, created_by=current_user.email)
            db.add(db_member)
            db.flush()

            _sync_parents(db, db_member.id, parents_data)
            audit_log.write(
                db,
                current_user.email,
                "CREATE_BATCH",
                "member",
                db_member.id,
                f"{db_member.first_name} {db_member.last_name}",
            )
            imported_count += 1
        except Exception as exc:
            errors.append({"index": idx, "name": f"{member.first_name} {member.last_name}", "error": str(exc)})

    db.commit()
    return schemas.BatchMemberImportResult(
        total=len(members_list),
        imported=imported_count,
        errors=errors,
    )


@router.get("/summary", response_model=schemas.MemberSummaryOut)
def get_members_summary(
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "read")),
):
    members = db.query(models.Member).all()

    athletes = [m for m in members if m.association_role not in STAFF_ROLES]
    total_athletes = len(athletes)
    total_staff = len(members) - total_athletes

    today = date.today()
    soon = today + timedelta(days=30)
    medical_expired = medical_expiring_soon = medical_valid = medical_not_set = 0
    for m in athletes:
        if not m.medical_certificate_expiry:
            medical_not_set += 1
        elif m.medical_certificate_expiry < today:
            medical_expired += 1
        elif m.medical_certificate_expiry <= soon:
            medical_expiring_soon += 1
        else:
            medical_valid += 1

    compliance_rate = round((medical_valid / total_athletes * 100.0), 1) if total_athletes > 0 else 100.0

    total_groups = db.query(models.Group).count()

    # Calculate financial stats for current year and current month
    current_year_start = date(today.year, 1, 1)
    current_year_end = date(today.year, 12, 31)
    
    payments = db.query(models.MemberPayment).all()
    year_payments = [p for p in payments if p.payment_date and current_year_start <= p.payment_date <= current_year_end]
    month_payments = [p for p in year_payments if p.payment_date and p.payment_date.month == today.month]

    payments_current_year_total = round(sum(float(p.amount) for p in year_payments), 2)
    payments_current_year_count = len(year_payments)
    payments_current_month_total = round(sum(float(p.amount) for p in month_payments), 2)

    return schemas.MemberSummaryOut(
        total_athletes=total_athletes,
        total_staff=total_staff,
        total_groups=total_groups,
        medical_expired=medical_expired,
        medical_expiring_soon=medical_expiring_soon,
        medical_valid=medical_valid,
        medical_not_set=medical_not_set,
        compliance_rate=compliance_rate,
        payments_current_year_total=payments_current_year_total,
        payments_current_year_count=payments_current_year_count,
        payments_current_month_total=payments_current_month_total,
    )


@router.get("/{member_id}", response_model=schemas.MemberOut)
def get_member(
    member_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "read")),
):
    member = (
        db.query(models.Member)
        .options(joinedload(models.Member.parents))
        .filter(models.Member.id == member_id)
        .first()
    )
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return member


@router.put("/{member_id}", response_model=schemas.MemberOut)
def update_member(
    member_id: int,
    data: schemas.MemberUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("members", "update")),
):
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    parents_data = data.parents
    member_data = data.model_dump(exclude={"parents"})

    for field, value in member_data.items():
        setattr(member, field, value)
    member.updated_at = datetime.now(timezone.utc)
    member.updated_by = current_user.email

    _sync_parents(db, member_id, parents_data)
    audit_log.write(db, current_user.email, "UPDATE", "member", member.id,
                    f"{member.first_name} {member.last_name}")
    db.commit()
    db.refresh(member)
    return member


@router.delete("/{member_id}", status_code=204)
def delete_member(
    member_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("members", "delete")),
):
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    label = f"{member.first_name} {member.last_name}"
    db.delete(member)
    audit_log.write(db, current_user.email, "DELETE", "member", member_id, label)
    db.commit()
