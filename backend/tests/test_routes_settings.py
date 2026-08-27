def test_settings_and_branding(client, admin_headers):
    """Test retrieving and updating system settings and club branding."""
    # 1. Get Settings
    get_res = client.get("/settings", headers=admin_headers)
    assert get_res.status_code == 200
    settings = get_res.json()
    assert "backup_enabled" in settings

    # 2. Update System Settings
    update_res = client.put(
        "/settings",
        json={
            "backup_enabled": False,
            "backup_hour": 3,
            "backup_retain_days": 45,
            "audit_retain_days": 180,
            "session_duration": "8h",
        },
        headers=admin_headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["backup_enabled"] in [False, "false"]

    # 3. Get Club Branding (Public endpoint)
    brand_get = client.get("/settings/branding")
    assert brand_get.status_code == 200
    branding = brand_get.json()
    assert "app_name" in branding

    # 4. Update Club Branding (Superadmin only)
    brand_update = client.put(
        "/settings/branding",
        json={
            "app_name": "AthletiBase",
            "club_name": "Test AthletiBase Club",
            "club_subtitle": "Amateur Team",
            "club_sport": "baseball",
            "club_primary_color": "#1976d2",
        },
        headers=admin_headers,
    )
    assert brand_update.status_code == 200
    assert brand_update.json()["club_name"] == "Test AthletiBase Club"
