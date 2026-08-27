import pytest
from datetime import timedelta
from jose import jwt
from fastapi import HTTPException
import auth
import models


def test_password_hashing_and_verification():
    """Test bcrypt hashing and verification."""
    password = "SuperSecurePassword2026!"
    hashed = auth.hash_password(password)
    assert hashed != password
    assert auth.verify_password(password, hashed) is True
    assert auth.verify_password("WrongPassword!", hashed) is False


def test_create_access_token():
    """Test JWT access token creation and decoding."""
    payload = {"sub": "user@test.it", "role": "admin", "permissions": ["members:read"]}
    token = auth.create_access_token(data=payload, expire_minutes=15)
    decoded = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
    assert decoded["sub"] == "user@test.it"
    assert decoded["role"] == "admin"
    assert decoded["permissions"] == ["members:read"]
    assert "exp" in decoded


def test_require_superadmin_dependency():
    """Test require_superadmin authorization check."""
    # Allowed for superadmin
    admin_user = models.User(email="admin@admin.it", is_active=True)
    admin_role = models.Role(name="superadmin", is_system=True)
    admin_user.role = admin_role
    assert auth.require_superadmin(admin_user) == admin_user

    # Forbidden for non-superadmin
    coach_user = models.User(email="coach@test.it", is_active=True)
    coach_role = models.Role(name="coach", is_system=False)
    coach_user.role = coach_role
    with pytest.raises(HTTPException) as exc_info:
        auth.require_superadmin(coach_user)
    assert exc_info.value.status_code == 403


def test_require_permission_dependency():
    """Test require_permission dependency generator."""
    perm_checker = auth.require_permission("members", "write")

    # Superadmin bypass
    super_user = models.User(email="admin@admin.it", is_active=True)
    super_role = models.Role(name="superadmin", is_system=True)
    super_user.role = super_role
    assert perm_checker(super_user) == super_user

    # Allowed with explicit permission
    manager_user = models.User(email="manager@test.it", is_active=True)
    manager_role = models.Role(name="manager", is_system=False, permissions=["members:write"])
    manager_user.role = manager_role
    assert perm_checker(manager_user) == manager_user

    # Forbidden without permission
    coach_user = models.User(email="coach@test.it", is_active=True)
    coach_role = models.Role(name="coach", is_system=False, permissions=["members:read"])
    coach_user.role = coach_role
    with pytest.raises(HTTPException) as exc_info:
        perm_checker(coach_user)
    assert exc_info.value.status_code == 403
