import os
import pytest
from fastapi.testclient import TestClient

# Set test encryption key and env vars BEFORE importing app/database
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ["ENCRYPTION_KEY"] = "test-encryption-key-32-bytes-ok!"
os.environ["JWT_SECRET"] = "test-jwt-secret-very-long-and-secure-token-64-bytes-sample-key!!"
os.environ["APP_NAME"] = "AthletiBase"
os.environ["CLUB_NAME"] = "Test Club ASD"
os.environ["BACKUP_DIR"] = "/tmp/test_backups"
os.environ["ATTACHMENTS_DIR"] = "/tmp/test_attachments"

# Ensure temp directories exist
os.makedirs("/tmp/test_backups", exist_ok=True)
os.makedirs("/tmp/test_attachments", exist_ok=True)

from database import Base, engine, SessionLocal, get_db
import models
import auth
from main import app


@pytest.fixture(autouse=True)
def setup_test_db():
    """Create tables and seed initial test data cleanly for each test."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # 1. Seed Roles safely
    superadmin_role = db.query(models.Role).filter(models.Role.name == "superadmin").first()
    if not superadmin_role:
        superadmin_role = models.Role(name="superadmin", is_system=True, permissions=[], can_impersonate_role_ids=[])
        db.add(superadmin_role)
        db.flush()

    admin_role = db.query(models.Role).filter(models.Role.name == "admin").first()
    if not admin_role:
        admin_role = models.Role(
            name="admin",
            is_system=True,
            permissions=[
                "members:read", "members:write", "members:create", "members:delete",
                "users:read", "users:write", "users:create", "users:delete",
                "roles:read", "roles:write", "roles:create", "roles:delete",
                "logs:read",
            ],
            can_impersonate_role_ids=[],
        )
        db.add(admin_role)
        db.flush()

    coach_role = db.query(models.Role).filter(models.Role.name == "coach").first()
    if not coach_role:
        coach_role = models.Role(
            name="coach",
            is_system=False,
            permissions=["members:read", "groups:read"],
            can_impersonate_role_ids=[],
        )
        db.add(coach_role)
        db.flush()

    # 2. Seed Superadmin User
    if not db.query(models.User).filter(models.User.email == "admin@admin.it").first():
        superadmin_user = models.User(
            email="admin@admin.it",
            hashed_password=auth.hash_password("Admin2026!"),
            is_active=True,
            role_id=superadmin_role.id,
            created_by="system",
        )
        db.add(superadmin_user)

    # 3. Seed Coach User
    if not db.query(models.User).filter(models.User.email == "coach@athletibase.it").first():
        coach_user = models.User(
            email="coach@athletibase.it",
            hashed_password=auth.hash_password("Coach2026!"),
            is_active=True,
            role_id=coach_role.id,
            created_by="system",
        )
        db.add(coach_user)

    db.commit()
    db.close()

    yield

    # Clean up tables between test runs
    clean_db = SessionLocal()
    for table in reversed(Base.metadata.sorted_tables):
        clean_db.execute(table.delete())
    clean_db.commit()
    clean_db.close()


@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def admin_token():
    return auth.create_access_token(
        data={"sub": "admin@admin.it", "role": "superadmin", "permissions": []}
    )


@pytest.fixture
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture
def coach_token():
    return auth.create_access_token(
        data={"sub": "coach@athletibase.it", "role": "coach", "permissions": ["members:read", "groups:read"]}
    )


@pytest.fixture
def coach_headers(coach_token):
    return {"Authorization": f"Bearer {coach_token}"}
