def test_users_crud_and_preferences(client, admin_headers):
    """Test user creation, listing, updating preferences, and safeguards."""
    # 1. Create a User
    user_payload = {
        "email": "secretary@athletibase.it",
        "password": "SecretaryPassword2026!",
        "role_id": 2,  # admin
    }
    create_res = client.post("/users", json=user_payload, headers=admin_headers)
    assert create_res.status_code == 201
    user = create_res.json()
    user_id = user["id"]
    assert user["email"] == "secretary@athletibase.it"

    # 2. List Users
    list_users = client.get("/users", headers=admin_headers)
    assert list_users.status_code == 200
    assert len(list_users.json()) >= 2

    # 3. Update User
    update_res = client.put(
        f"/users/{user_id}",
        json={"email": "secretary@athletibase.it", "role_id": 2, "is_active": False},
        headers=admin_headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["is_active"] is False

    # 4. Get Current User Preferences
    pref_res = client.get("/users/me/preferences", headers=admin_headers)
    assert pref_res.status_code == 200
    prefs = pref_res.json()
    assert prefs["language"] in ["it", "en"]

    # 5. Update Preferences
    pref_update = client.put(
        "/users/me/preferences",
        json={"language": "en", "date_format": "YYYY-MM-DD", "time_format": "24h"},
        headers=admin_headers,
    )
    assert pref_update.status_code == 200
    assert pref_update.json()["language"] == "en"

    # 6. Delete User
    del_res = client.delete(f"/users/{user_id}", headers=admin_headers)
    assert del_res.status_code == 204
