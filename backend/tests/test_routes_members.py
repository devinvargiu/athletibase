def test_member_crud_lifecycle(client, admin_headers):
    """Test full CRUD lifecycle of member (Athlete/Staff) with encrypted fields."""
    # 1. Create Member
    payload = {
        "first_name": "Giovanni",
        "last_name": "Verdi",
        "date_of_birth": "2008-04-12",
        "association_role": "athlete",
        "email": "giovanni.verdi@test.it",
        "phone": "3331234567",
        "fiscal_code": "VRDGVN08D12H501Z",
        "jersey_number": 10,
        "is_registered": True,
        "parents": [
            {
                "first_name": "Paolo",
                "last_name": "Verdi",
                "relationship_type": "father",
                "phone": "3339876543",
                "fiscal_code": "VRDPLA75C10H501Y",
            }
        ],
    }
    create_res = client.post("/members", json=payload, headers=admin_headers)
    assert create_res.status_code == 201
    member = create_res.json()
    member_id = member["id"]
    assert member["first_name"] == "Giovanni"
    assert member["last_name"] == "Verdi"
    assert len(member["parents"]) == 1

    # 2. List Members
    list_res = client.get("/members", headers=admin_headers)
    assert list_res.status_code == 200
    members = list_res.json()
    assert len(members) >= 1
    assert any(m["id"] == member_id for m in members)

    # 3. Get Single Member
    get_res = client.get(f"/members/{member_id}", headers=admin_headers)
    assert get_res.status_code == 200
    assert get_res.json()["fiscal_code"] == "VRDGVN08D12H501Z"

    # 4. Update Member
    update_payload = {
        "first_name": "Giovanni",
        "last_name": "Verdi",
        "date_of_birth": "2008-04-12",
        "jersey_number": 44,
        "association_role": "athlete",
        "parents": [],
    }
    update_res = client.put(f"/members/{member_id}", json=update_payload, headers=admin_headers)
    assert update_res.status_code == 200
    assert update_res.json()["jersey_number"] == 44

    # 5. Delete Member
    del_res = client.delete(f"/members/{member_id}", headers=admin_headers)
    assert del_res.status_code == 204

    # 6. Verify Deletion
    get_del = client.get(f"/members/{member_id}", headers=admin_headers)
    assert get_del.status_code == 404


def test_member_unauthorized_access(client):
    """Test accessing members endpoint without authentication."""
    response = client.get("/members")
    assert response.status_code == 401
