from sqlalchemy import Column, Integer, String, Boolean, Date, ForeignKey, DateTime, func, JSON, Numeric
from sqlalchemy.orm import relationship
from database import Base
from encryption import EncryptedString, EncryptedDate, EncryptedBoolean


class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, server_default=func.now(), nullable=False)
    user_email = Column(String(255), nullable=False)
    action = Column(String(50), nullable=False)
    resource_type = Column(String(50), nullable=False)
    resource_id = Column(Integer, nullable=True)
    resource_label = Column(String(255), nullable=True)


class Role(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    is_system = Column(Boolean, default=False, nullable=False)
    permissions = Column(JSON, nullable=False, default=list)
    can_impersonate_role_ids = Column(JSON, nullable=False, default=list)

    users = relationship("User", back_populates="role")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    created_by = Column(String(255), nullable=False)
    updated_at = Column(DateTime, nullable=True)
    updated_by = Column(String(255), nullable=True)

    role = relationship("Role", back_populates="users")


class Member(Base):
    __tablename__ = "members"

    id = Column(Integer, primary_key=True, index=True)

    # Encrypted personal identifiers
    first_name = Column(EncryptedString(1000), nullable=False)
    last_name = Column(EncryptedString(1000), nullable=False)
    date_of_birth = Column(EncryptedDate(), nullable=False)
    birth_place = Column(EncryptedString(1000), nullable=True)
    birth_province = Column(EncryptedString(500), nullable=True)
    nationality = Column(EncryptedString(1000), nullable=True)
    sex = Column(EncryptedString(500), nullable=True)

    # Encrypted contact / document fields
    phone = Column(EncryptedString(1000), nullable=True)
    fiscal_code = Column(EncryptedString(1000), nullable=True)
    id_card_number = Column(EncryptedString(1000), nullable=True)
    id_card_expiry = Column(EncryptedDate(), nullable=True)
    email = Column(EncryptedString(1000), nullable=True)
    address_residence = Column(EncryptedString(1000), nullable=True)
    address_domicile = Column(EncryptedString(1000), nullable=True)

    # Encrypted health / legal fields
    allergies = Column(EncryptedString(2000), nullable=True)
    has_104_certification = Column(EncryptedBoolean(), nullable=False, default=False)
    law_article = Column(EncryptedString(1000), nullable=True)
    is_minor = Column(EncryptedBoolean(), nullable=False, default=False)
    medical_certificate_expiry = Column(EncryptedDate(), nullable=True)

    # Encrypted association identifier
    fibs_card_number = Column(EncryptedString(500), nullable=True)

    # Non-personal operational fields — stored in plaintext
    kit_size = Column(String(5), nullable=True)
    association_role = Column(String(50), nullable=True)
    jersey_number = Column(Integer, nullable=True)
    membership_fee_expiry = Column(Date, nullable=True)
    is_registered = Column(Boolean, nullable=False, default=False)

    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    created_by = Column(String(255), nullable=False)
    updated_at = Column(DateTime, nullable=True)
    updated_by = Column(String(255), nullable=True)

    payments = relationship("MemberPayment", back_populates="member", cascade="all, delete-orphan")
    parents = relationship("MemberParent", back_populates="member", cascade="all, delete-orphan")


class MemberParent(Base):
    __tablename__ = "member_parents"

    id = Column(Integer, primary_key=True, index=True)
    member_id = Column(Integer, ForeignKey("members.id", ondelete="CASCADE"), nullable=False)
    first_name = Column(EncryptedString(1000), nullable=False)
    last_name = Column(EncryptedString(1000), nullable=False)
    phone = Column(EncryptedString(1000), nullable=False)
    fiscal_code = Column(EncryptedString(1000), nullable=False)
    relationship_type = Column(String(20), nullable=False)  # father | mother | guardian

    member = relationship("Member", back_populates="parents")


class UserPreference(Base):
    __tablename__ = "user_preferences"

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    language = Column(String(5), nullable=False, default="it")
    date_format = Column(String(20), nullable=False, default="DD/MM/YYYY")
    time_format = Column(String(5), nullable=False, default="24h")


class SystemConfig(Base):
    __tablename__ = "system_config"

    key = Column(String(100), primary_key=True)
    value = Column(String(500), nullable=False)
    updated_at = Column(DateTime, nullable=True)
    updated_by = Column(String(255), nullable=True)


class MemberPayment(Base):
    __tablename__ = "member_payments"

    id = Column(Integer, primary_key=True, index=True)
    member_id = Column(Integer, ForeignKey("members.id", ondelete="CASCADE"), nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)
    payment_date = Column(Date, nullable=False)
    period = Column(String(20), nullable=False)
    notes = Column(String(500), nullable=True)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    created_by = Column(String(255), nullable=False)

    member = relationship("Member", back_populates="payments")


class Group(Base):
    __tablename__ = "groups"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(String(500), nullable=True)
    color = Column(String(7), nullable=False, default="#4a90e2")
    logic = Column(String(3), nullable=False, default="AND")
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    created_by = Column(String(255), nullable=False)

    rules = relationship("GroupRule", back_populates="group", cascade="all, delete-orphan")


class GroupRule(Base):
    __tablename__ = "group_rules"

    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("groups.id", ondelete="CASCADE"), nullable=False)
    field = Column(String(50), nullable=False)
    operator = Column(String(20), nullable=False)
    value = Column(String(500), nullable=False)
    value2 = Column(String(500), nullable=True)

    group = relationship("Group", back_populates="rules")


class Attachment(Base):
    __tablename__ = "attachments"

    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String(50), nullable=False, index=True)  # "member" | "payment"
    entity_id = Column(Integer, nullable=False, index=True)
    category = Column(String(50), nullable=False)  # "medical_certificate" | "payment_receipt" | "id_card" | "general"
    original_filename = Column(EncryptedString(1000), nullable=False)
    stored_filename = Column(String(255), nullable=False, unique=True)
    content_type = Column(String(100), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    file_hash_sha256 = Column(String(64), nullable=False)
    description = Column(EncryptedString(1000), nullable=True)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    created_by = Column(String(255), nullable=False)


