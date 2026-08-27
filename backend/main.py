import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

import models
from auth import hash_password
from database import engine, SessionLocal
from routers import auth, members, users, roles, audit, payments, settings, groups, backups, attachments
import scheduler as sched

# Columns added after the initial schema. Each entry is (table, column, definition).
_MIGRATIONS = [
    ("users",   "created_by",  "VARCHAR(255) NOT NULL DEFAULT 'system'"),
    ("users",   "updated_at",  "TIMESTAMP NULL"),
    ("users",   "updated_by",  "VARCHAR(255) NULL"),
    ("members", "created_at",                  "TIMESTAMP NOT NULL DEFAULT now()"),
    ("members", "created_by",                  "VARCHAR(255) NOT NULL DEFAULT 'system'"),
    ("members", "updated_at",                  "TIMESTAMP NULL"),
    ("members", "updated_by",                  "VARCHAR(255) NULL"),
    ("members", "birth_place",                 "VARCHAR(1000) NULL"),
    ("members", "birth_province",              "VARCHAR(500) NULL"),
    ("members", "nationality",                 "VARCHAR(1000) NULL"),
    ("members", "fiscal_code",                 "VARCHAR(1000) NULL"),
    ("members", "id_card_number",              "VARCHAR(1000) NULL"),
    ("members", "id_card_expiry",              "VARCHAR(500) NULL"),
    ("members", "address_residence",           "VARCHAR(1000) NULL"),
    ("members", "address_domicile",            "VARCHAR(1000) NULL"),
    ("members", "email",                       "VARCHAR(1000) NULL"),
    ("members", "sex",                         "VARCHAR(500) NULL"),
    ("members", "phone",                       "VARCHAR(1000) NULL"),
    ("members", "allergies",                   "VARCHAR(2000) NULL"),
    ("members", "has_104_certification",       "VARCHAR(500) NOT NULL DEFAULT ''"),
    ("members", "law_article",                 "VARCHAR(1000) NULL"),
    ("members", "is_minor",                    "VARCHAR(500) NOT NULL DEFAULT ''"),
    ("members", "kit_size",                    "VARCHAR(5) NULL"),
    ("members", "association_role",            "VARCHAR(50) NULL"),
    ("members", "jersey_number",               "INTEGER NULL"),
    ("members", "fibs_card_number",            "VARCHAR(500) NULL"),
    ("members", "medical_certificate_expiry",  "VARCHAR(500) NULL"),
    ("members", "membership_fee_expiry",       "DATE NULL"),
    ("members", "is_registered",               "BOOLEAN NOT NULL DEFAULT FALSE"),
    ("roles",   "permissions",                 "JSON NOT NULL DEFAULT '[]'"),
]

# Widen VARCHAR columns to fit AES-256-GCM ciphertext (base64-encoded).
_COLUMN_WIDENING = [
    ("members", "first_name",      "VARCHAR(1000)"),
    ("members", "last_name",       "VARCHAR(1000)"),
    ("members", "fiscal_code",     "VARCHAR(1000)"),
    ("members", "id_card_number",  "VARCHAR(1000)"),
    ("members", "email",           "VARCHAR(1000)"),
    ("members", "address_residence", "VARCHAR(1000)"),
    ("members", "address_domicile",  "VARCHAR(1000)"),
    ("members", "birth_place",     "VARCHAR(1000)"),
    ("members", "nationality",     "VARCHAR(1000)"),
    ("members", "birth_province",  "VARCHAR(500)"),
    ("members", "sex",             "VARCHAR(500)"),
    ("members", "fibs_card_number","VARCHAR(500)"),
]

# Rename Italian column names to English. Runs before ADD COLUMN so it is safe:
# if the old name exists it gets renamed; ADD COLUMN IF NOT EXISTS then skips it.
_COLUMN_RENAMES = [
    ("members",        "recapito_telefonico", "phone"),
    ("members",        "allergie",            "allergies"),
    ("members",        "certificazione_104",  "has_104_certification"),
    ("members",        "articolo_legge",      "law_article"),
    ("members",        "is_minorenne",        "is_minor"),
    ("members",        "taglia_divisa",       "kit_size"),
    ("members",        "numero_casacca",      "jersey_number"),
    ("members",        "numero_tessera_fibs", "fibs_card_number"),
    ("member_parents", "nome",                "first_name"),
    ("member_parents", "cognome",             "last_name"),
    ("member_parents", "recapito_telefonico", "phone"),
    ("member_parents", "codice_fiscale",      "fiscal_code"),
    ("member_parents", "tipo_parentela",      "relationship_type"),
]

# Convert non-VARCHAR columns to VARCHAR so they can hold AES-256-GCM ciphertext.
# Each entry: (table, column, new_varchar_type, USING cast expression).
_COLUMN_TYPE_CHANGES = [
    ("members", "date_of_birth",             "VARCHAR(500)", "date_of_birth::TEXT"),
    ("members", "id_card_expiry",            "VARCHAR(500)", "id_card_expiry::TEXT"),
    ("members", "medical_certificate_expiry","VARCHAR(500)", "medical_certificate_expiry::TEXT"),
    ("members", "has_104_certification",     "VARCHAR(500)", "has_104_certification::TEXT"),
    ("members", "is_minor",                  "VARCHAR(500)", "is_minor::TEXT"),
]

# Migrate Italian enum values to English.
_VALUE_MIGRATIONS = [
    ("member_parents", "relationship_type", "padre",  "father"),
    ("member_parents", "relationship_type", "madre",  "mother"),
    ("member_parents", "relationship_type", "tutore", "guardian"),
    ("members",        "sex",               "altro",  "other"),
    ("members",        "association_role",  "player", "athlete"),
]


def _migrate():
    if "sqlite" in engine.url.drivername:
        return
    with engine.connect() as conn:
        # 1. Rename Italian column names to English (idempotent)
        for table, old_col, new_col in _COLUMN_RENAMES:
            conn.execute(text(f"""
                DO $$ BEGIN
                    IF EXISTS (
                        SELECT 1 FROM information_schema.columns
                        WHERE table_name='{table}' AND column_name='{old_col}'
                    ) THEN
                        ALTER TABLE {table} RENAME COLUMN {old_col} TO {new_col};
                    END IF;
                END $$
            """))

        # 2. Convert DATE/BOOLEAN columns to VARCHAR for AES encryption (idempotent)
        for table, column, new_type, using_cast in _COLUMN_TYPE_CHANGES:
            conn.execute(text(f"""
                DO $$ BEGIN
                    IF EXISTS (
                        SELECT 1 FROM information_schema.columns
                        WHERE table_name='{table}' AND column_name='{column}'
                        AND data_type NOT IN ('character varying', 'text')
                    ) THEN
                        ALTER TABLE {table}
                            ALTER COLUMN {column} TYPE {new_type} USING {using_cast};
                    END IF;
                END $$
            """))

        # 3. Add new columns that do not exist yet
        for table, column, definition in _MIGRATIONS:
            conn.execute(text(
                f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS {column} {definition}"
            ))

        # 4. Widen VARCHAR columns for ciphertext storage
        for table, column, new_type in _COLUMN_WIDENING:
            conn.execute(text(
                f"ALTER TABLE {table} ALTER COLUMN {column} TYPE {new_type}"
            ))

        # 5. Migrate Italian enum values to English
        for table, column, old_val, new_val in _VALUE_MIGRATIONS:
            conn.execute(text(
                f"UPDATE {table} SET {column} = '{new_val}' WHERE {column} = '{old_val}'"
            ))

        conn.commit()


_CONFIG_DEFAULTS = [
    ("backup_enabled",    "true"),
    ("backup_hour",       "2"),
    ("backup_retain_days","30"),
    ("audit_retain_days", "365"),
    ("session_duration",  "8h"),
]


def _seed():
    db = SessionLocal()
    try:
        superadmin = db.query(models.Role).filter(models.Role.name == "superadmin").first()
        if not superadmin:
            superadmin = models.Role(name="superadmin", is_system=True)
            db.add(superadmin)
            db.commit()
            db.refresh(superadmin)

        admin_email = os.getenv("SUPERADMIN_EMAIL", "admin@admin.it")
        admin_pwd = os.getenv("SUPERADMIN_PASSWORD", "Admin2026!")

        if not db.query(models.User).filter(models.User.email == admin_email).first():
            db.add(models.User(
                email=admin_email,
                hashed_password=hash_password(admin_pwd),
                role_id=superadmin.id,
                is_active=True,
                created_by="system",
            ))
            db.commit()

        for key, value in _CONFIG_DEFAULTS:
            if not db.query(models.SystemConfig).filter(models.SystemConfig.key == key).first():
                db.add(models.SystemConfig(key=key, value=value))
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    models.Base.metadata.create_all(bind=engine)
    _migrate()
    _seed()
    sched.start()
    yield
    sched.stop()


app = FastAPI(title="AthletiBase API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(members.router)
app.include_router(users.router)
app.include_router(roles.router)
app.include_router(audit.router)
app.include_router(payments.router)
app.include_router(settings.router)
app.include_router(groups.router)
app.include_router(backups.router)
app.include_router(attachments.router)

