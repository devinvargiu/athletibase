import io


def test_attachment_upload_and_download(client, admin_headers):
    """Test encrypted attachment upload, download, and deletion."""
    # 1. Create a Member first
    member_res = client.post(
        "/members",
        json={
            "first_name": "Anna",
            "last_name": "Galli",
            "date_of_birth": "2000-01-01",
            "association_role": "athlete",
        },
        headers=admin_headers,
    )
    assert member_res.status_code == 201
    member_id = member_res.json()["id"]

    # 2. Upload Medical Certificate (valid PDF)
    fake_pdf = io.BytesIO(b"%PDF-1.4 Fake Medical Certificate Content For Testing")
    upload_res = client.post(
        "/attachments/upload",
        data={
            "entity_type": "member",
            "entity_id": member_id,
            "category": "medical_cert",
            "description": "Certificato medico agonistico",
        },
        files={"file": ("certificato.pdf", fake_pdf, "application/pdf")},
        headers=admin_headers,
    )
    assert upload_res.status_code == 200
    attachment = upload_res.json()
    att_id = attachment["id"]
    assert attachment["original_filename"] == "certificato.pdf"
    assert attachment["category"] == "medical_cert"

    # 3. List Attachments for Member
    list_res = client.get(f"/attachments/entity/member/{member_id}", headers=admin_headers)
    assert list_res.status_code == 200
    assert len(list_res.json()) == 1

    # 4. Download Attachment (decrypted streaming)
    download_res = client.get(f"/attachments/{att_id}/download", headers=admin_headers)
    assert download_res.status_code == 200
    assert download_res.content == b"%PDF-1.4 Fake Medical Certificate Content For Testing"

    # 5. Delete Attachment
    del_res = client.delete(f"/attachments/{att_id}", headers=admin_headers)
    assert del_res.status_code == 200
    assert del_res.json()["message"] == "Attachment deleted successfully"
