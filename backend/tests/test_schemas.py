import pytest
from datetime import date
from pydantic import ValidationError
import schemas


def test_password_complexity_validator():
    """Test password strength validation in schemas."""
    # Valid password: min 8 chars, 1 uppercase, 1 digit, 1 special char
    assert schemas._check_password("Password2026!") == "Password2026!"
    assert schemas._check_password("Secure#99") == "Secure#99"

    # Invalid: no uppercase
    with pytest.raises(ValueError):
        schemas._check_password("password2026!")

    # Invalid: no digit
    with pytest.raises(ValueError):
        schemas._check_password("PasswordSpecial!")

    # Invalid: no special char
    with pytest.raises(ValueError):
        schemas._check_password("Password2026")

    # Invalid: too short
    with pytest.raises(ValueError):
        schemas._check_password("Pass1!")


def test_club_branding_update_schema():
    """Test ClubBrandingUpdate schema and length bounds."""
    valid = schemas.ClubBrandingUpdate(
        club_name="Olimpia Basket Milano",
        club_subtitle="A.S.D. Pallacanestro",
        club_sport="basketball",
        club_primary_color="#e65100",
    )
    assert valid.club_name == "Olimpia Basket Milano"

    # Exceeding maximum length
    with pytest.raises(ValidationError):
        schemas.ClubBrandingUpdate(
            club_name="A" * 65  # max length is 60
        )


def test_member_create_schema():
    """Test MemberCreate validation."""
    member_data = schemas.MemberCreate(
        first_name="Marco",
        last_name="Bianchi",
        date_of_birth=date(2010, 5, 20),
        association_role="athlete",
        email="marco.bianchi@test.it",
        fiscal_code="BNCMRC10E20H501Z",
    )
    assert member_data.first_name == "Marco"
    assert member_data.last_name == "Bianchi"
    assert member_data.association_role == "athlete"


def test_payment_create_schema():
    """Test PaymentCreate validation."""
    payment = schemas.PaymentCreate(
        amount=150.0,
        payment_date=date(2026, 9, 1),
        period="2026/2027",
        notes="Quota iscrizione annuale",
    )
    assert payment.amount == 150.0
    assert payment.period == "2026/2027"
