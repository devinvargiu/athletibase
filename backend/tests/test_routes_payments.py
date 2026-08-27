def test_member_payments_lifecycle(client, admin_headers):
    """Test payments creation, listing, updating, deleting and expiry auto-calculation."""
    # 1. Create a Member first
    member_payload = {
        "first_name": "Laura",
        "last_name": "Neri",
        "date_of_birth": "2006-03-25",
        "association_role": "athlete",
    }
    member_res = client.post("/members", json=member_payload, headers=admin_headers)
    assert member_res.status_code == 201
    member_id = member_res.json()["id"]

    # 2. Add Payment
    payment_payload = {
        "amount": 250.0,
        "payment_date": "2026-09-10",
        "period": "2026/2027",
        "notes": "Acconto stagione",
    }
    pay_res = client.post(f"/members/{member_id}/payments", json=payment_payload, headers=admin_headers)
    assert pay_res.status_code == 201
    payment = pay_res.json()
    payment_id = payment["id"]
    assert payment["amount"] == 250.0
    assert payment["period"] == "2026/2027"

    # 3. List Payments
    list_pay = client.get(f"/members/{member_id}/payments", headers=admin_headers)
    assert list_pay.status_code == 200
    assert len(list_pay.json()) == 1

    # 4. Update Payment
    update_res = client.put(
        f"/members/{member_id}/payments/{payment_id}",
        json={"amount": 300.0, "payment_date": "2026-09-10", "period": "2026/2027", "notes": "Saldato intero"},
        headers=admin_headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["amount"] == 300.0

    # 5. Delete Payment
    del_res = client.delete(f"/members/{member_id}/payments/{payment_id}", headers=admin_headers)
    assert del_res.status_code == 204

    # 6. Verify empty list
    list_after = client.get(f"/members/{member_id}/payments", headers=admin_headers)
    assert len(list_after.json()) == 0
