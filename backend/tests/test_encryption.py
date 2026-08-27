import os
import pytest
from datetime import date
from encryption import (
    _get_key,
    _encrypt,
    _decrypt,
    EncryptedString,
    EncryptedDate,
    EncryptedBoolean,
)


def test_encryption_key_handling():
    """Test encryption key retrieval and fallback."""
    os.environ["ENCRYPTION_KEY"] = "custom-key-that-is-at-least-32-chars-long"
    key = _get_key()
    assert len(key) == 32
    assert key == b"custom-key-that-is-at-least-32-c"

    os.environ["ENCRYPTION_KEY"] = "short"
    fallback_key = _get_key()
    assert len(fallback_key) == 32
    assert fallback_key == b"dev-key-athletibase-32-bytes-ok!"

    # Restore 32-char test key
    os.environ["ENCRYPTION_KEY"] = "test-encryption-key-32-bytes-ok!"


def test_encrypt_decrypt_roundtrip():
    """Test standard string encryption and decryption roundtrip."""
    os.environ["ENCRYPTION_KEY"] = "test-encryption-key-32-bytes-ok!"
    original = "Mario Rossi - Codice Fiscale: RSSMRA85M01H501Z"
    encrypted = _encrypt(original)
    assert encrypted != original
    assert len(encrypted) > len(original)

    decrypted = _decrypt(encrypted)
    assert decrypted == original


def test_encrypted_string_decorator():
    """Test EncryptedString TypeDecorator bind and result processing."""
    os.environ["ENCRYPTION_KEY"] = "test-encryption-key-32-bytes-ok!"
    enc_type = EncryptedString()
    assert enc_type.process_bind_param(None, None) is None
    assert enc_type.process_result_value(None, None) is None

    # Normal encryption
    bound = enc_type.process_bind_param("Via Roma 123", None)
    assert bound is not None
    assert bound != "Via Roma 123"

    retrieved = enc_type.process_result_value(bound, None)
    assert retrieved == "Via Roma 123"

    # Legacy plaintext fallback
    legacy = "Old Plaintext Value"
    assert enc_type.process_result_value(legacy, None) == legacy


def test_encrypted_date_decorator():
    """Test EncryptedDate TypeDecorator."""
    os.environ["ENCRYPTION_KEY"] = "test-encryption-key-32-bytes-ok!"
    date_type = EncryptedDate()
    assert date_type.process_bind_param(None, None) is None
    assert date_type.process_result_value(None, None) is None

    test_date = date(2005, 6, 15)
    bound = date_type.process_bind_param(test_date, None)
    assert isinstance(bound, str)

    retrieved = date_type.process_result_value(bound, None)
    assert retrieved == test_date

    # ISO string bind
    bound_str = date_type.process_bind_param("2005-06-15", None)
    assert date_type.process_result_value(bound_str, None) == test_date

    # Plaintext ISO date fallback
    assert date_type.process_result_value("2010-01-01", None) == date(2010, 1, 1)


def test_encrypted_boolean_decorator():
    """Test EncryptedBoolean TypeDecorator."""
    os.environ["ENCRYPTION_KEY"] = "test-encryption-key-32-bytes-ok!"
    bool_type = EncryptedBoolean()
    assert bool_type.process_bind_param(None, None) is None
    assert bool_type.process_result_value(None, None) is None

    bound_true = bool_type.process_bind_param(True, None)
    assert bool_type.process_result_value(bound_true, None) is True

    bound_false = bool_type.process_bind_param(False, None)
    assert bool_type.process_result_value(bound_false, None) is False

    # Plaintext fallback
    assert bool_type.process_result_value("True", None) is True
    assert bool_type.process_result_value("False", None) is False
