import audit_log
import models


def test_audit_log_write(db_session):
    """Test writing audit log records."""
    audit_log.write(
        db=db_session,
        user_email="admin@admin.it",
        action="create",
        resource_type="member",
        resource_id=42,
        resource_label="Mario Rossi",
    )
    db_session.commit()

    logs = db_session.query(models.AuditLog).all()
    assert len(logs) == 1
    log = logs[0]
    assert log.user_email == "admin@admin.it"
    assert log.action == "create"
    assert log.resource_type == "member"
    assert log.resource_id == 42
    assert log.resource_label == "Mario Rossi"
