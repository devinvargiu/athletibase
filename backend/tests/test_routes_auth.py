def test_login_success(client):
    """Test successful login with superadmin credentials."""
    response = client.post(
        "/auth/login",
        json={"email": "admin@admin.it", "password": "Admin2026!"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_password(client):
    """Test login failure with wrong password."""
    response = client.post(
        "/auth/login",
        json={"email": "admin@admin.it", "password": "WrongPassword!"},
    )
    assert response.status_code == 401
    assert "Invalid credentials" in response.json()["detail"]


def test_login_nonexistent_user(client):
    """Test login failure with non-existent email."""
    response = client.post(
        "/auth/login",
        json={"email": "nobody@test.it", "password": "Password123!"},
    )
    assert response.status_code == 401
