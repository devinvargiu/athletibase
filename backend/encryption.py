"""
AES-256-GCM encrypted SQLAlchemy column types.
Set ENCRYPTION_KEY env var to a 32-character string in production.
"""
import base64
import os
from datetime import date as date_type

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from sqlalchemy import String
from sqlalchemy.types import TypeDecorator

# Dev fallback key — exactly 32 bytes. Override in production via ENCRYPTION_KEY env var.
_DEV_KEY = b"dev-key-athletibase-32-bytes-ok!"


def _get_key() -> bytes:
    raw = os.getenv("ENCRYPTION_KEY", "")
    if len(raw) >= 32:
        return raw[:32].encode("utf-8")
    return _DEV_KEY


def _encrypt(value: str) -> str:
    key = _get_key()
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    ct = aesgcm.encrypt(nonce, value.encode("utf-8"), None)
    return base64.b64encode(nonce + ct).decode("ascii")


def _decrypt(value: str) -> str:
    key = _get_key()
    aesgcm = AESGCM(key)
    raw = base64.b64decode(value)
    nonce, ct = raw[:12], raw[12:]
    return aesgcm.decrypt(nonce, ct, None).decode("utf-8")


class EncryptedString(TypeDecorator):
    """AES-256-GCM encrypted varchar. Gracefully decrypts legacy plaintext rows."""

    impl = String
    cache_ok = True

    def __init__(self, length: int = 1000):
        super().__init__(length)

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        return _encrypt(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        try:
            return _decrypt(value)
        except Exception:
            return value  # Legacy plaintext row — return as-is


class EncryptedDate(TypeDecorator):
    """AES-256-GCM encrypted date stored as ISO-8601 string in VARCHAR(500).
    Handles legacy rows where the column was still a plain DATE type."""

    impl = String  # class-level type class; length passed via __init__
    cache_ok = True

    def __init__(self):
        super().__init__(500)

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        s = value.isoformat() if isinstance(value, date_type) else str(value)
        return _encrypt(s)

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        try:
            return date_type.fromisoformat(_decrypt(value))
        except Exception:
            # Legacy: plain date string or date object returned by the driver
            if isinstance(value, date_type):
                return value
            try:
                return date_type.fromisoformat(str(value)[:10])
            except Exception:
                return None


class EncryptedBoolean(TypeDecorator):
    """AES-256-GCM encrypted boolean stored as 'true'/'false' in VARCHAR(500).
    Handles legacy rows where the column was still a plain BOOLEAN type."""

    impl = String  # class-level type class; length passed via __init__
    cache_ok = True

    def __init__(self):
        super().__init__(500)

    def process_bind_param(self, value, dialect):
        if value is None:
            return None
        return _encrypt("true" if value else "false")

    def process_result_value(self, value, dialect):
        if value is None:
            return None
        try:
            return _decrypt(value) == "true"
        except Exception:
            # Legacy: plain boolean or string representation
            if isinstance(value, bool):
                return value
            return str(value).lower().strip() in ("true", "t", "1", "yes")
