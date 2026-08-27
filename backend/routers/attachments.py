import io
import urllib.parse
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.responses import Response
from sqlalchemy.orm import Session

import models
import schemas
from auth import get_current_user
from database import get_db
import attachments as attachment_service

router = APIRouter(prefix="/attachments", tags=["attachments"])


def _check_entity_permission(user: models.User, entity_type: str, required_action: str = "read"):
    """Validates that the authenticated user has permission to access the entity's attachments."""
    if user.role.name == "superadmin":
        return

    perms = user.role.permissions or []
    if entity_type == "member":
        if f"members:{required_action}" not in perms and "members:read" not in perms:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions to access member documents",
            )
    elif entity_type == "payment":
        if f"payments:{required_action}" not in perms and "payments:read" not in perms:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions to access payment receipts",
            )
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown entity type: {entity_type}",
        )


@router.post("/upload", response_model=schemas.AttachmentOut)
async def upload_attachment(
    entity_type: str = Form(...),
    entity_id: int = Form(...),
    category: str = Form(...),
    description: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    _check_entity_permission(current_user, entity_type, required_action="create")

    # Verify target entity exists
    if entity_type == "member":
        member = db.query(models.Member).filter(models.Member.id == entity_id).first()
        if not member:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    elif entity_type == "payment":
        payment = db.query(models.MemberPayment).filter(models.MemberPayment.id == entity_id).first()
        if not payment:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment record not found")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty")

    # Magic bytes verification
    try:
        real_content_type = attachment_service.detect_and_validate_mime(file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    # Encrypt and save to disk
    try:
        stored_filename, sha256_hash, original_size = attachment_service.save_encrypted_attachment(file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

    original_filename = file.filename or f"document_{category}"

    attachment = models.Attachment(
        entity_type=entity_type,
        entity_id=entity_id,
        category=category,
        original_filename=original_filename,
        stored_filename=stored_filename,
        content_type=real_content_type,
        file_size_bytes=original_size,
        file_hash_sha256=sha256_hash,
        description=description,
        created_by=current_user.email,
    )
    db.add(attachment)
    db.commit()
    db.refresh(attachment)

    return attachment


@router.get("/entity/{entity_type}/{entity_id}", response_model=List[schemas.AttachmentOut])
def list_entity_attachments(
    entity_type: str,
    entity_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    _check_entity_permission(current_user, entity_type, required_action="read")
    return (
        db.query(models.Attachment)
        .filter(models.Attachment.entity_type == entity_type, models.Attachment.entity_id == entity_id)
        .order_by(models.Attachment.created_at.desc())
        .all()
    )


@router.get("/{attachment_id}/preview")
def preview_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    attachment = db.query(models.Attachment).filter(models.Attachment.id == attachment_id).first()
    if not attachment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attachment not found")

    _check_entity_permission(current_user, attachment.entity_type, required_action="read")

    try:
        decrypted_bytes = attachment_service.read_decrypted_attachment(attachment.stored_filename)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to decrypt document: {e}")

    safe_filename = urllib.parse.quote(attachment.original_filename)
    headers = {
        "Content-Disposition": f"inline; filename*=UTF-8''{safe_filename}",
        "Content-Length": str(len(decrypted_bytes)),
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    }
    return Response(content=decrypted_bytes, media_type=attachment.content_type, headers=headers)


@router.get("/{attachment_id}/download")
def download_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    attachment = db.query(models.Attachment).filter(models.Attachment.id == attachment_id).first()
    if not attachment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attachment not found")

    _check_entity_permission(current_user, attachment.entity_type, required_action="read")

    try:
        decrypted_bytes = attachment_service.read_decrypted_attachment(attachment.stored_filename)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Failed to decrypt document: {e}")

    safe_filename = urllib.parse.quote(attachment.original_filename)
    headers = {
        "Content-Disposition": f"attachment; filename*=UTF-8''{safe_filename}",
        "Content-Length": str(len(decrypted_bytes)),
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    }
    return Response(content=decrypted_bytes, media_type=attachment.content_type, headers=headers)


@router.delete("/{attachment_id}")
def delete_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    attachment = db.query(models.Attachment).filter(models.Attachment.id == attachment_id).first()
    if not attachment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attachment not found")

    _check_entity_permission(current_user, attachment.entity_type, required_action="delete")

    # Wipe file from disk
    attachment_service.delete_attachment_file(attachment.stored_filename)

    db.delete(attachment)
    db.commit()
    return {"message": "Attachment deleted successfully"}
