import hashlib
import os
import uuid
from typing import Tuple, Optional
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from encryption import _get_key

ATTACHMENTS_DIR = os.getenv("ATTACHMENTS_DIR", "/app/attachments")
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB

# Magic bytes definitions for strict MIME type validation
MAGIC_BYTES = {
    "application/pdf": [b"%PDF-"],
    "image/jpeg": [b"\xff\xd8\xff"],
    "image/png": [b"\x89PNG\r\n\x1a\n"],
    "image/webp": [b"RIFF"],  # and 'WEBP' at offset 8
}


def ensure_attachments_dir() -> str:
    os.makedirs(ATTACHMENTS_DIR, exist_ok=True)
    return ATTACHMENTS_DIR


def detect_and_validate_mime(data: bytes) -> str:
    """Inspects raw byte headers to verify that the file matches an authorized MIME type."""
    if len(data) < 4:
        raise ValueError("File is empty or corrupt")

    # PDF check
    if data.startswith(b"%PDF-"):
        return "application/pdf"

    # JPEG check
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"

    # PNG check
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"

    # WEBP check (RIFF....WEBP)
    if data.startswith(b"RIFF") and len(data) >= 12 and data[8:12] == b"WEBP":
        return "image/webp"

    raise ValueError("Unsupported or invalid file format. Only PDF, JPG, PNG, and WEBP files are permitted.")


def encrypt_file_bytes(data: bytes) -> bytes:
    """Encrypts file bytes using AES-256-GCM with a random 12-byte nonce."""
    key = _get_key()
    aesgcm = AESGCM(key)
    nonce = os.urandom(12)
    ciphertext = aesgcm.encrypt(nonce, data, None)
    return nonce + ciphertext


def decrypt_file_bytes(encrypted_data: bytes) -> bytes:
    """Decrypts file bytes encrypted with AES-256-GCM."""
    if len(encrypted_data) < 28:  # 12-byte nonce + minimum 16-byte tag
        raise ValueError("Encrypted data is invalid or truncated")
    key = _get_key()
    aesgcm = AESGCM(key)
    nonce = encrypted_data[:12]
    ciphertext_and_tag = encrypted_data[12:]
    return aesgcm.decrypt(nonce, ciphertext_and_tag, None)


def save_encrypted_attachment(file_bytes: bytes) -> Tuple[str, str, int]:
    """
    Encrypts file bytes with AES-256-GCM and stores them on disk with a UUID filename.
    Returns: (stored_filename, sha256_hash, original_file_size)
    """
    if len(file_bytes) > MAX_FILE_SIZE_BYTES:
        raise ValueError(f"File size exceeds maximum allowable limit of {MAX_FILE_SIZE_BYTES // (1024 * 1024)} MB")

    ensure_attachments_dir()
    sha256_hash = hashlib.sha256(file_bytes).hexdigest()
    encrypted = encrypt_file_bytes(file_bytes)

    # Secure random UUID filename
    stored_filename = f"{uuid.uuid4().hex}.enc"
    safe_path = os.path.join(ATTACHMENTS_DIR, os.path.basename(stored_filename))

    with open(safe_path, "wb") as f:
        f.write(encrypted)

    return stored_filename, sha256_hash, len(file_bytes)


def read_decrypted_attachment(stored_filename: str) -> bytes:
    """Reads and decrypts an attachment from disk on-the-fly."""
    safe_filename = os.path.basename(stored_filename)
    safe_path = os.path.join(ATTACHMENTS_DIR, safe_filename)

    if not os.path.isfile(safe_path):
        raise FileNotFoundError(f"Attachment file not found on disk")

    with open(safe_path, "rb") as f:
        encrypted_data = f.read()

    return decrypt_file_bytes(encrypted_data)


def delete_attachment_file(stored_filename: Optional[str]) -> bool:
    """Safely deletes an encrypted file from disk."""
    if not stored_filename:
        return False
    safe_filename = os.path.basename(stored_filename)
    safe_path = os.path.join(ATTACHMENTS_DIR, safe_filename)
    try:
        if os.path.isfile(safe_path):
            os.remove(safe_path)
            return True
    except Exception:
        pass
    return False
