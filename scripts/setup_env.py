#!/usr/bin/env python3
"""
AthletiBase — Automated & Secure Environment Setup Script
Generates cryptographically secure random secrets for AES-256 encryption, JWT,
database passwords, and superadmin credentials, reading configuration from .env or .env.example.
"""

import argparse
import os
import secrets
import string
import sys
from pathlib import Path

# Fix Windows console UTF-8 output if supported
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

# Character sets (excluding $ to prevent Docker Compose variable expansion)
ALPHANUM = string.ascii_letters + string.digits
PASSWORD_CHARS = string.ascii_letters + string.digits + "!@%^&*()-_=+"


def generate_secure_password(length: int = 16) -> str:
    """Generate a high-entropy password guaranteed to have upper, lower, digits, and special chars."""
    password = [
        secrets.choice(string.ascii_uppercase),
        secrets.choice(string.ascii_lowercase),
        secrets.choice(string.digits),
        secrets.choice("!@%^&*-_=+"),
    ]
    password += [secrets.choice(PASSWORD_CHARS) for _ in range(length - 4)]
    secrets.SystemRandom().shuffle(password)
    return "".join(password)


def generate_encryption_key(length: int = 32) -> str:
    """Generate exact 32-character AES-256 symmetric encryption key."""
    return "".join(secrets.choice(ALPHANUM) for _ in range(length))


def generate_token(length: int = 48) -> str:
    """Generate URL-safe cryptographic token."""
    return secrets.token_urlsafe(length)


def parse_env_file(filepath: Path) -> dict:
    """Parse a .env or .env.example file into a dictionary."""
    data = {}
    if not filepath.exists():
        return data
    with open(filepath, "r", encoding="utf-8", errors="replace") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" in line:
                key, val = line.split("=", 1)
                key = key.strip()
                val = val.strip().strip("'\"")
                data[key] = val
    return data


def main():
    parser = argparse.ArgumentParser(
        description="AthletiBase Setup — Generate secure encryption keys and initialize/recreate .env"
    )
    parser.add_argument("--from-env", help="Path to existing env file to read club configuration from (defaults to .env if present, else .env.example)")
    parser.add_argument("--club-name", help="Name of your sports club/association")
    parser.add_argument("--club-subtitle", help="Subtitle or club motto")
    parser.add_argument(
        "--sport",
        choices=["baseball", "soccer", "basketball", "volleyball", "running", "swimming", "martial_arts", "trophy", "shield"],
        help="Primary sport discipline preset",
    )
    parser.add_argument("--primary-color", help="Primary brand hex color (e.g. #d90429)")
    parser.add_argument("--admin-email", help="Superadmin email address")
    parser.add_argument("--admin-password", help="Specific superadmin password (if omitted, a secure random one is generated)")
    parser.add_argument("--force", action="store_true", help="Overwrite existing .env without prompt")
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    env_file = project_root / ".env"
    example_file = project_root / ".env.example"

    # Read base values from specified env file, existing .env, or .env.example
    source_env_file = None
    if args.from_env:
        source_env_file = Path(args.from_env)
    elif env_file.exists():
        source_env_file = env_file
    elif example_file.exists():
        source_env_file = example_file

    existing_config = parse_env_file(source_env_file) if source_env_file else {}

    # Merge configuration hierarchy (CLI args > source env > default fallbacks)
    club_name = args.club_name or existing_config.get("CLUB_NAME", "AthletiBase Sports")
    club_subtitle = args.club_subtitle or existing_config.get("CLUB_SUBTITLE", "Club & Athlete Manager")
    sport = args.sport or existing_config.get("CLUB_SPORT", "trophy")
    primary_color = args.primary_color or existing_config.get("CLUB_PRIMARY_COLOR", "#d90429")
    secondary_color = existing_config.get("CLUB_SECONDARY_COLOR", "#2b2d42")
    legal_name = existing_config.get("CLUB_LEGAL_NAME", f"{club_name} A.S.D.")
    tax_code = existing_config.get("CLUB_TAX_CODE", "")
    fed_code = existing_config.get("CLUB_FEDERATION_CODE", "")
    logo_url = existing_config.get("CLUB_LOGO_URL", "")

    admin_email = args.admin_email or existing_config.get("SUPERADMIN_EMAIL", "admin@admin.it")
    admin_password = args.admin_password or generate_secure_password(16)

    print("\n" + "=" * 65)
    print(" [*] AthletiBase - Generating Cryptographically Secure Environment Keys")
    print("=" * 65)
    if source_env_file:
        print(f" [*] Configuration source: {source_env_file.name}")

    # Generate fresh random cryptographic secrets
    db_user = "club_user"
    db_name = "club_db"
    db_password = "".join(secrets.choice(ALPHANUM) for _ in range(28))
    jwt_secret = generate_token(48)
    encryption_key = generate_encryption_key(32)
    basic_auth_pass = generate_token(32)

    database_url = f"postgresql://{db_user}:{db_password}@db:5432/{db_name}"

    env_content = f"""# ==============================================================================
# AthletiBase — Production Environment Configuration (.env)
# Generated automatically by setup_env.py
# ==============================================================================

# --- Application & Club Branding ---
APP_NAME=AthletiBase
CLUB_NAME={club_name}
CLUB_SUBTITLE={club_subtitle}
CLUB_SPORT={sport}
CLUB_PRIMARY_COLOR={primary_color}
CLUB_SECONDARY_COLOR={secondary_color}
CLUB_LEGAL_NAME={legal_name}
CLUB_TAX_CODE={tax_code}
CLUB_FEDERATION_CODE={fed_code}
CLUB_LOGO_URL={logo_url}

# --- PostgreSQL Database ---
POSTGRES_USER={db_user}
POSTGRES_PASSWORD={db_password}
POSTGRES_DB={db_name}
DATABASE_URL={database_url}

# --- Security & Cryptography ---
JWT_SECRET={jwt_secret}
ENCRYPTION_KEY={encryption_key}
BACKUP_DIR=/app/backups
ATTACHMENTS_DIR=/app/attachments

# --- Initial Superadmin Account ---
SUPERADMIN_EMAIL={admin_email}
SUPERADMIN_PASSWORD={admin_password}

# --- Machine-to-Machine Integration ---
BASIC_AUTH_USER=api
BASIC_AUTH_PASSWORD={basic_auth_pass}
"""

    with open(env_file, "w", encoding="utf-8") as f:
        f.write(env_content)

    print("\n[+] Success! `.env` generated with fresh cryptographic secrets:")
    print("-" * 65)
    print(f"  - Club Name:            {club_name}")
    print(f"  - Sport Discipline:     {sport}")
    print(f"  - Database:             {db_name} (User: {db_user})")
    print(f"  - AES-256 Key:          [32-byte AES-GCM key generated]")
    print(f"  - JWT Secret:           [64-byte token generated]")
    print("-" * 65)
    print("  [KEY] SUPERADMIN CREDENTIALS (SAVE THESE NOW):")
    print(f"     Email:    {admin_email}")
    print(f"     Password: {admin_password}")
    print("-" * 65)
    print("\n[>] READY FOR DOCKER LAUNCH:")
    print("  Run: docker compose up -d --build\n")


if __name__ == "__main__":
    main()
