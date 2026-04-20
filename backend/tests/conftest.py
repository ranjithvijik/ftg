"""Pytest configuration and shared fixtures."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db
from app.auth import get_password_hash

from sqlalchemy.pool import StaticPool

# Use file-based SQLite for testing to avoid :memory: pitfalls
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, 
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="function")
def db():
    """Create a fresh database for each test."""
    from app import models  # Ensure models are registered with Base.metadata
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db):
    """Create a test client with a mock database session."""
    def override_get_db():
        try:
            yield db
        finally:
            pass
    
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def test_farmer(db):
    """Create a test farmer user."""
    from app.models import User, UserRole
    user = User(
        email="farmer@example.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.FARMER,
        business_name="Test Farm",
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def test_grocer(db):
    """Create a test grocer user."""
    from app.models import User, UserRole
    user = User(
        email="grocer@example.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.GROCER,
        business_name="Test Shop",
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def farmer_token(test_farmer):
    """Get access token for test farmer."""
    from app.auth import create_access_token
    return create_access_token(data={"sub": str(test_farmer.id)})


@pytest.fixture
def grocer_token(test_grocer):
    """Get access token for test grocer."""
    from app.auth import create_access_token
    return create_access_token(data={"sub": str(test_grocer.id)})


@pytest.fixture
def auth_headers_farmer(farmer_token):
    """Get auth headers for farmer."""
    return {"Authorization": f"Bearer {farmer_token}"}


@pytest.fixture
def auth_headers_grocer(grocer_token):
    """Get auth headers for grocer."""
    return {"Authorization": f"Bearer {grocer_token}"}
