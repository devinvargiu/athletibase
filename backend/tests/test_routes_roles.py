def test_roles_crud_and_security(client, admin_headers):
    """Test role creation, permission assignment, and system role protections."""
    # 1. Create a custom role
    role_payload = {
        "name": "accountant",
        "permissions": ["members:read"],
        "can_impersonate_role_ids": [],
    }
    create_res = client.post("/roles", json=role_payload, headers=admin_headers)
    assert create_res.status_code == 201
    role = create_res.json()
    role_id = role["id"]
    assert role["name"] == "accountant"
    assert "members:read" in role["permissions"]

    # 2. List Roles
    list_res = client.get("/roles", headers=admin_headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) >= 3

    # 3. Update Role
    update_res = client.put(
        f"/roles/{role_id}",
        json={"name": "senior_accountant", "permissions": ["members:read"]},
        headers=admin_headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["name"] == "senior_accountant"

    # 4. System Role Protection: cannot modify superadmin
    superadmin_update = client.put(
        "/roles/1",
        json={"name": "hacked_admin", "permissions": []},
        headers=admin_headers,
    )
    assert superadmin_update.status_code == 400

    # 5. Delete Custom Role
    del_res = client.delete(f"/roles/{role_id}", headers=admin_headers)
    assert del_res.status_code == 204
