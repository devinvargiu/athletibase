import pytest
import attachments


def test_mime_detection_pdf():
    pdf_bytes = b"%PDF-1.4 sample pdf content for testing"
    assert attachments.detect_and_validate_mime(pdf_bytes) == "application/pdf"


def test_mime_detection_png():
    png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
    assert attachments.detect_and_validate_mime(png_bytes) == "image/png"


def test_mime_detection_jpeg():
    jpeg_bytes = b"\xff\xd8\xff\xe0\x00\x10JFIF"
    assert attachments.detect_and_validate_mime(jpeg_bytes) == "image/jpeg"


def test_mime_detection_unsupported():
    with pytest.raises(ValueError):
        attachments.detect_and_validate_mime(b"<!DOCTYPE html><html></html>")

    with pytest.raises(ValueError):
        attachments.detect_and_validate_mime(b"ab")  # too short


def test_encrypt_decrypt_file_bytes():
    sample_content = b"%PDF-1.4 Important Medical Certificate Content"
    encrypted = attachments.encrypt_file_bytes(sample_content)
    assert encrypted != sample_content
    assert len(encrypted) > len(sample_content)

    decrypted = attachments.decrypt_file_bytes(encrypted)
    assert decrypted == sample_content


def test_decrypt_invalid_bytes():
    with pytest.raises(ValueError):
        attachments.decrypt_file_bytes(b"short")
