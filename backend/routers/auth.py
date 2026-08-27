from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import schemas
from auth import verify_password, create_access_token, parse_duration
from database import get_db

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=schemas.TokenOut)
def login(data: schemas.LoginIn, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled")
    cfg = db.query(models.SystemConfig).filter(models.SystemConfig.key == "session_duration").first()
    expire_minutes = parse_duration(cfg.value if cfg else "8h")
    token = create_access_token(
        {"sub": user.email, "role": user.role.name, "permissions": user.role.permissions or []},
        expire_minutes=expire_minutes,
    )
    return {"access_token": token}
