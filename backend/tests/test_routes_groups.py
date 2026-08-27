def test_groups_crud_and_rules(client, admin_headers):
    """Test group creation, dynamic rule matching, and group deletion."""
    # 1. Create a Member who will match the group rules (age <= 15)
    member_res = client.post(
        "/members",
        json={
            "first_name": "Davide",
            "last_name": "Rossi",
            "date_of_birth": "2015-01-01",
            "association_role": "athlete",
        },
        headers=admin_headers,
    )
    assert member_res.status_code == 201
    member_id = member_res.json()["id"]

    # 2. Create a Group (Under 15)
    group_payload = {
        "name": "Under 15 Baseball",
        "description": "Squadra giovanile U15",
        "color": "#1976d2",
        "logic": "AND",
        "rules": [
            {
                "field": "age",
                "operator": "lte",
                "value": "15",
            }
        ],
    }
    create_group = client.post("/groups", json=group_payload, headers=admin_headers)
    assert create_group.status_code == 201
    group = create_group.json()
    group_id = group["id"]
    assert group["name"] == "Under 15 Baseball"

    # 3. List Groups
    list_groups = client.get("/groups", headers=admin_headers)
    assert list_groups.status_code == 200
    assert len(list_groups.json()) >= 1

    # 4. Get Group Members (Matched by rule)
    get_members = client.get(f"/groups/{group_id}/members", headers=admin_headers)
    assert get_members.status_code == 200
    members = get_members.json()
    assert any(m["id"] == member_id for m in members)

    # 5. Delete Group
    del_group = client.delete(f"/groups/{group_id}", headers=admin_headers)
    assert del_group.status_code == 204
