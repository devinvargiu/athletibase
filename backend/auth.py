import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, HTTPBasic, HTTPBasicCredentials
from sqlalchemy.orm import Session
import models
from database import get_db

SECRET_KEY = os.environ.get("JWT_SECRET", "dev-secret-change-in-production")
ALGORITHM = "HS256"
DEFAULT_SESSION_MINUTES = 480  # 8h

# Credenziali Basic Auth per accesso via curl/integrazioni esterne.
# Impostare BASIC_AUTH_USER e BASIC_AUTH_PASSWORD come variabili d'ambiente.
_BASIC_USER     = os.environ.get("BASIC_AUTH_USER",     "api")
_BASIC_PASSWORD = os.environ.get("BASIC_AUTH_PASSWORD", "change-me-in-production")

_DURATION_RE = __import__("re").compile(r"^(\d+)([wdhm])$")
_MULTIPLIERS = {"w": 7 * 24 * 60, "d": 24 * 60, "h": 60, "m": 1}


def parse_duration(s: str) -> int:
    m = _DURATION_RE.match(s.strip().lower())
    if not m:
        return DEFAULT_SESSION_MINUTES
    value, unit = int(m.group(1)), m.group(2)
    return max(1, value * _MULTIPLIERS[unit])


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# auto_error=False: restituisce None invece di 401 quando manca il token/credenziali,
# permettendo il fallback al metodo di autenticazione successivo.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)
basic_scheme  = HTTPBasic(auto_error=False)


def hash_password(plain: str) -> str:
    return pwd_context.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(data: dict, expire_minutes: int = DEFAULT_SESSION_MINUTES) -> str:
    payload = data.copy()
    payload["exp"] = datetime.now(timezone.utc) + timedelta(minutes=expire_minutes)
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def _superadmin_user(email: str) -> models.User:
    role = models.Role()
    role.name = "superadmin"
    role.permissions = []
    user = models.User()
    user.email = email
    user.is_active = True
    user.role = role
    return user


def get_current_user(
    token: Optional[str] = Depends(oauth2_scheme),
    credentials: Optional[HTTPBasicCredentials] = Depends(basic_scheme),
    db: Session = Depends(get_db),
) -> models.User:
    # --- Percorso 1: Bearer JWT ---
    if token:
        exc = HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            email: str = payload.get("sub", "")
            if not email:
                raise exc
        except JWTError:
            raise exc
        user = db.query(models.User).filter(models.User.email == email).first()
        if not user or not user.is_active:
            raise exc
        setattr(user, "impersonated_by", payload.get("impersonated_by"))
        return user

    # --- Percorso 2: HTTP Basic Auth (curl -u api:password ...) ---
    if credentials:
        user_ok = secrets.compare_digest(credentials.username, _BASIC_USER)
        pass_ok = secrets.compare_digest(credentials.password, _BASIC_PASSWORD)
        if user_ok and pass_ok:
            return _superadmin_user(f"basic:{credentials.username}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Basic"},
        )

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
        headers={"WWW-Authenticate": "Bearer"},
    )


def require_superadmin(current_user: models.User = Depends(get_current_user)) -> models.User:
    if current_user.role.name != "superadmin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Superadmin access required")
    return current_user


def require_permission(resource: str, action: str):
    def dep(current_user: models.User = Depends(get_current_user)) -> models.User:
        if current_user.role.name == "superadmin":
            return current_user
        permissions = current_user.role.permissions or []
        if f"{resource}:{action}" not in permissions:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
        return current_user
    return dep
