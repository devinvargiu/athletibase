def test_audit_logs_endpoint(client, admin_headers):
    """Test retrieving and filtering audit logs."""
    # Perform an action that logs an audit entry
    res_member = client.post(
        "/members",
        json={"first_name": "Test", "last_name": "Audit", "date_of_birth": "2000-01-01", "association_role": "athlete"},
        headers=admin_headers,
    )
    assert res_member.status_code == 201

    # Query audit logs
    res = client.get("/audit", headers=admin_headers)
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    assert any(log["resource_type"] == "member" for log in data)
