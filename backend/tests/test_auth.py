"""Tests for authentication endpoints."""
import pytest


def test_register_farmer(client):
    """Test registering a new farmer."""
    response = client.post(
        "/auth/register",
        json={
            "email": "new_farmer@example.com",
            "password": "password123",
            "role": "farmer",
            "business_name": "New Farm"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["role"] == "farmer"
    assert data["user"]["business_name"] == "New Farm"


def test_register_grocer(client):
    """Test registering a new grocer."""
    response = client.post(
        "/auth/register",
        json={
            "email": "new_grocer@example.com",
            "password": "password123",
            "role": "grocer",
            "business_name": "New Shop"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["role"] == "grocer"


def test_register_duplicate_email(client, test_farmer):
    """Test registering with an existing email."""
    response = client.post(
        "/auth/register",
        json={
            "email": test_farmer.email,
            "password": "password123",
            "role": "grocer",
            "business_name": "Another Shop"
        }
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Email already registered"


def test_login_success(client, test_farmer):
    """Test login with correct credentials."""
    response = client.post(
        "/auth/login",
        json={
            "email": test_farmer.email,
            "password": "password123"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == test_farmer.email


def test_login_wrong_password(client, test_farmer):
    """Test login with wrong password."""
    response = client.post(
        "/auth/login",
        json={
            "email": test_farmer.email,
            "password": "wrongpassword"
        }
    )
    assert response.status_code == 401


def test_login_nonexistent_user(client):
    """Test login with email that doesn't exist."""
    response = client.post(
        "/auth/login",
        json={
            "email": "ghost@example.com",
            "password": "password123"
        }
    )
    assert response.status_code == 401
