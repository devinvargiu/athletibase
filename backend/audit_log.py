from typing import Optional
from sqlalchemy.orm import Session
import models


def write(
    db: Session,
    user_email: str,
    action: str,
    resource_type: str,
    resource_id: Optional[int],
    resource_label: str,
) -> None:
    try:
        log_entry = models.AuditLog(
            user_email=user_email,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            resource_label=resource_label,
        )
        db.add(log_entry)
    except Exception:
        pass
