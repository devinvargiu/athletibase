import os
import gzip


def test_backups_endpoint(client, admin_headers, monkeypatch, tmp_path):
    """Test backups listing and deletion."""
    test_backup_dir = str(tmp_path / "backups")
    os.makedirs(test_backup_dir, exist_ok=True)
    monkeypatch.setenv("BACKUP_DIR", test_backup_dir)

    # Create dummy backup file
    backup_file = os.path.join(test_backup_dir, "backup_2026-08-27_030000.sql.gz")
    with gzip.open(backup_file, "wb") as f:
        f.write(b"-- SQL DUMP")

    # List backups
    res = client.get("/backups", headers=admin_headers)
    assert res.status_code == 200
    backups = res.json()
    assert len(backups) == 1
    assert backups[0]["filename"] == "backup_2026-08-27_030000.sql.gz"

    # Delete backup
    del_res = client.delete("/backups/backup_2026-08-27_030000.sql.gz", headers=admin_headers)
    assert del_res.status_code == 200
