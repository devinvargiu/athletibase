import re
from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

import models
import schemas
from auth import require_permission
from database import get_db

router = APIRouter(prefix="/members/{member_id}/payments", tags=["payments"])


def _period_to_expiry(period: str) -> Optional[date]:
    """Extract the last 4-digit year from period and return 31/12 of that year."""
    years = re.findall(r'\d{4}', period)
    if not years:
        return None
    return date(int(years[-1]), 12, 31)


def _refresh_membership_expiry(member_id: int, db: Session) -> None:
    """Recompute and store membership_fee_expiry from all payments for this member."""
    payments = (
        db.query(models.MemberPayment)
        .filter(models.MemberPayment.member_id == member_id)
        .all()
    )
    expiry_dates = [_period_to_expiry(p.period) for p in payments]
    expiry_dates = [d for d in expiry_dates if d is not None]
    new_expiry = max(expiry_dates) if expiry_dates else None

    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if member:
        member.membership_fee_expiry = new_expiry


def _get_member(member_id: int, db: Session) -> models.Member:
    member = db.query(models.Member).filter(models.Member.id == member_id).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    return member


@router.get("", response_model=List[schemas.PaymentOut])
def list_payments(
    member_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "read")),
):
    _get_member(member_id, db)
    return (
        db.query(models.MemberPayment)
        .filter(models.MemberPayment.member_id == member_id)
        .order_by(models.MemberPayment.payment_date.desc())
        .all()
    )


@router.post("", response_model=schemas.PaymentOut, status_code=201)
def create_payment(
    member_id: int,
    data: schemas.PaymentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_permission("members", "create")),
):
    _get_member(member_id, db)
    payment = models.MemberPayment(**data.model_dump(), member_id=member_id, created_by=current_user.email)
    db.add(payment)
    db.flush()
    _refresh_membership_expiry(member_id, db)
    db.commit()
    db.refresh(payment)
    return payment


@router.put("/{payment_id}", response_model=schemas.PaymentOut)
def update_payment(
    member_id: int,
    payment_id: int,
    data: schemas.PaymentCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "update")),
):
    payment = (
        db.query(models.MemberPayment)
        .filter(models.MemberPayment.id == payment_id, models.MemberPayment.member_id == member_id)
        .first()
    )
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    for field, value in data.model_dump().items():
        setattr(payment, field, value)
    db.flush()
    _refresh_membership_expiry(member_id, db)
    db.commit()
    db.refresh(payment)
    return payment


@router.delete("/{payment_id}", status_code=204)
def delete_payment(
    member_id: int,
    payment_id: int,
    db: Session = Depends(get_db),
    _: models.User = Depends(require_permission("members", "delete")),
):
    payment = (
        db.query(models.MemberPayment)
        .filter(models.MemberPayment.id == payment_id, models.MemberPayment.member_id == member_id)
        .first()
    )
    if not payment:
        raise HTTPException(status_code=404, detail="Payment not found")
    db.delete(payment)
    db.flush()
    _refresh_membership_expiry(member_id, db)
    db.commit()
