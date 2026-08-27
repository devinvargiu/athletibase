import re
from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator

_PASSWORD_RE = re.compile(r"^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$")


def _check_password(v: str) -> str:
    if not _PASSWORD_RE.match(v):
        raise ValueError(
            "Password must be at least 8 characters and contain at least "
            "one uppercase letter, one number, and one special character."
        )
    return v


# --- Role ---

class RoleCreate(BaseModel):
    name: str
    permissions: List[str] = []
    can_impersonate_role_ids: List[int] = []


class RoleUpdate(BaseModel):
    name: Optional[str] = None
    permissions: Optional[List[str]] = None
    can_impersonate_role_ids: Optional[List[int]] = None


class RoleOut(BaseModel):
    id: int
    name: str
    is_system: bool
    permissions: List[str] = []
    can_impersonate_role_ids: List[int] = []

    model_config = {"from_attributes": True}


class ImpersonateOut(BaseModel):
    access_token: str
    impersonated_by: str
    target_email: str
    target_role: str



# --- User ---

class UserCreate(BaseModel):
    email: str
    password: str
    role_id: int

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        return _check_password(v)


class UserUpdate(BaseModel):
    email: str
    role_id: int
    is_active: bool
    password: Optional[str] = None

    @field_validator("password", mode="before")
    @classmethod
    def validate_password(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v != "":
            return _check_password(v)
        return None


class UserOut(BaseModel):
    id: int
    email: str
    is_active: bool
    role: RoleOut
    created_at: datetime
    created_by: str
    updated_at: Optional[datetime]
    updated_by: Optional[str]

    model_config = {"from_attributes": True}


# --- Auth ---

class LoginIn(BaseModel):
    email: str
    password: str


class ChangePasswordIn(BaseModel):
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        return _check_password(v)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


# --- Member Parent ---

class ParentBase(BaseModel):
    first_name: str
    last_name: str
    phone: str
    fiscal_code: str
    relationship_type: str  # father | mother | guardian


class ParentCreate(ParentBase):
    pass


class ParentOut(ParentBase):
    id: int
    member_id: int

    model_config = {"from_attributes": True}


# --- Member ---

class MemberBase(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: date
    birth_place: Optional[str] = None
    birth_province: Optional[str] = None
    nationality: Optional[str] = None
    sex: Optional[str] = None
    phone: Optional[str] = None
    fiscal_code: Optional[str] = None
    id_card_number: Optional[str] = None
    id_card_expiry: Optional[date] = None
    email: Optional[str] = None
    address_residence: Optional[str] = None
    address_domicile: Optional[str] = None
    allergies: Optional[str] = None
    has_104_certification: bool = False
    law_article: Optional[str] = None
    is_minor: bool = False
    kit_size: Optional[str] = None
    association_role: Optional[str] = None
    jersey_number: Optional[int] = None
    fibs_card_number: Optional[str] = None
    medical_certificate_expiry: Optional[date] = None
    membership_fee_expiry: Optional[date] = None
    is_registered: bool = False


class MemberCreate(MemberBase):
    parents: List[ParentCreate] = []


class MemberUpdate(MemberBase):
    parents: List[ParentCreate] = []


class MemberOut(MemberBase):
    id: int
    parents: List[ParentOut] = []
    created_at: datetime
    created_by: str
    updated_at: Optional[datetime]
    updated_by: Optional[str]

    model_config = {"from_attributes": True}


class MemberSummaryOut(BaseModel):
    total_athletes: int
    total_staff: int
    total_groups: int
    medical_expired: int
    medical_expiring_soon: int
    medical_valid: int
    medical_not_set: int
    compliance_rate: float = 100.0
    payments_current_year_total: float = 0.0
    payments_current_year_count: int = 0
    payments_current_month_total: float = 0.0


class BatchMemberImportResult(BaseModel):
    total: int
    imported: int
    errors: List[dict] = []


# --- Member Payment ---

class PaymentBase(BaseModel):
    amount: float
    payment_date: date
    period: str
    notes: Optional[str] = None


class PaymentCreate(PaymentBase):
    pass


class PaymentOut(PaymentBase):
    id: int
    member_id: int
    created_at: datetime
    created_by: str

    model_config = {"from_attributes": True}


# --- System Config ---

_DURATION_RE = re.compile(r"^\d+[wdhm]$")


class SystemConfigOut(BaseModel):
    backup_enabled: str
    backup_hour: str
    backup_retain_days: str
    audit_retain_days: str
    session_duration: str


class SystemConfigUpdate(BaseModel):
    backup_enabled: bool
    backup_hour: int
    backup_retain_days: int
    audit_retain_days: int
    session_duration: str = "8h"

    @field_validator("session_duration")
    @classmethod
    def validate_session_duration(cls, v: str) -> str:
        v = v.strip().lower()
        if not _DURATION_RE.match(v) or v.startswith("0"):
            raise ValueError("Invalid format — use: 30m, 8h, 7d, 2w")
        return v


# --- Club Branding & Customization ---

class ClubBrandingOut(BaseModel):
    app_name: str = "AthletiBase"
    club_name: str = "AthletiBase Sports"
    club_subtitle: str = "Club & Athlete Manager"
    club_sport: str = "trophy"
    club_primary_color: str = "#d90429"
    club_secondary_color: str = "#2b2d42"
    club_legal_name: str = "AthletiBase Sports A.S.D."
    club_tax_code: Optional[str] = None
    club_federation_code: Optional[str] = None
    club_logo_url: Optional[str] = None


class ClubBrandingUpdate(BaseModel):
    app_name: Optional[str] = "AthletiBase"
    club_name: str = Field(..., max_length=60)
    club_subtitle: Optional[str] = Field("", max_length=80)
    club_sport: Optional[str] = "trophy"
    club_primary_color: Optional[str] = "#d90429"
    club_secondary_color: Optional[str] = "#2b2d42"
    club_legal_name: Optional[str] = ""
    club_tax_code: Optional[str] = None
    club_federation_code: Optional[str] = None
    club_logo_url: Optional[str] = None


# --- User Preferences ---

_VALID_LANGUAGES = {"en", "it"}
_VALID_DATE_FORMATS = {"DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"}
_VALID_TIME_FORMATS = {"24h", "12h"}


class UserPreferenceOut(BaseModel):
    language: str
    date_format: str
    time_format: str

    model_config = {"from_attributes": True}


class UserPreferenceUpdate(BaseModel):
    language: str
    date_format: str
    time_format: str

    @field_validator("language")
    @classmethod
    def validate_language(cls, v: str) -> str:
        if v not in _VALID_LANGUAGES:
            raise ValueError(f"Invalid language. Valid values: {_VALID_LANGUAGES}")
        return v

    @field_validator("date_format")
    @classmethod
    def validate_date_format(cls, v: str) -> str:
        if v not in _VALID_DATE_FORMATS:
            raise ValueError(f"Invalid date format. Valid values: {_VALID_DATE_FORMATS}")
        return v

    @field_validator("time_format")
    @classmethod
    def validate_time_format(cls, v: str) -> str:
        if v not in _VALID_TIME_FORMATS:
            raise ValueError(f"Invalid time format. Valid values: {_VALID_TIME_FORMATS}")
        return v


# --- Group ---

class GroupRuleBase(BaseModel):
    field: str
    operator: str
    value: str
    value2: Optional[str] = None


class GroupRuleOut(GroupRuleBase):
    id: int
    group_id: int

    model_config = {"from_attributes": True}


class GroupCreate(BaseModel):
    name: str
    description: Optional[str] = None
    color: str = "#4a90e2"
    logic: str = "AND"
    rules: List[GroupRuleBase] = []


class GroupUpdate(GroupCreate):
    pass


class GroupOut(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    color: str
    logic: str
    rules: List[GroupRuleOut] = []
    created_at: datetime
    created_by: str
    member_count: Optional[int] = None

    model_config = {"from_attributes": True}


# --- Audit Log ---

class AuditLogOut(BaseModel):
    id: int
    timestamp: datetime
    user_email: str
    action: str
    resource_type: str
    resource_id: Optional[int]
    resource_label: Optional[str]

    model_config = {"from_attributes": True}


# --- Attachment ---

class AttachmentOut(BaseModel):
    id: int
    entity_type: str
    entity_id: int
    category: str
    original_filename: str
    stored_filename: str
    content_type: str
    file_size_bytes: int
    file_hash_sha256: str
    description: Optional[str] = None
    created_at: datetime
    created_by: str

    model_config = {"from_attributes": True}

