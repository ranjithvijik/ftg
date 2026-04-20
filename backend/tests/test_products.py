"""Tests for product endpoints."""
import pytest


def test_create_product(client, auth_headers_farmer):
    """Test farmer creating a product."""
    response = client.post(
        "/products",
        headers=auth_headers_farmer,
        json={
            "name": "Organic Carrots",
            "description": "Sweet and crunchy",
            "category": "Vegetables",
            "unit": "lb",
            "price_per_unit": 2.50,
            "quantity_available": 100,
            "min_order_quantity": 5,
            "is_organic": True
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Organic Carrots"
    assert data["price_per_unit"] == 2.50


def test_list_products_public(client, db, test_farmer):
    """Test listing products without authentication."""
    from app.models import Product
    # Add a product
    product = Product(
        farmer_id=test_farmer.id,
        name="Test Apple",
        category="Fruit",
        price_per_unit=1.0,
        quantity_available=10,
        is_active=True
    )
    db.add(product)
    db.commit()
    
    response = client.get("/products")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Test Apple"


def test_update_product_owner(client, db, test_farmer, auth_headers_farmer):
    """Test farmer updating their own product."""
    from app.models import Product
    product = Product(
        farmer_id=test_farmer.id,
        name="Old Name",
        category="Veg",
        price_per_unit=1.0,
        quantity_available=10,
        is_active=True
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    
    response = client.put(
        f"/products/{product.id}",
        headers=auth_headers_farmer,
        json={"name": "New Name"}
    )
    assert response.status_code == 200
    assert response.json()["name"] == "New Name"


def test_delete_product_owner(client, db, test_farmer, auth_headers_farmer):
    """Test farmer deleting (deactivating) their own product."""
    from app.models import Product
    product = Product(
        farmer_id=test_farmer.id,
        name="Kill Me",
        category="Veg",
        price_per_unit=1.0,
        quantity_available=10,
        is_active=True
    )
    db.add(product)
    db.commit()
    db.refresh(product)
    
    response = client.delete(
        f"/products/{product.id}",
        headers=auth_headers_farmer
    )
    assert response.status_code == 204
    
    # Check if deactivated
    db.refresh(product)
    assert product.is_active is False


def test_create_product_as_grocer(client, auth_headers_grocer):
    """Test that grocers cannot create products."""
    response = client.post(
        "/products",
        headers=auth_headers_grocer,
        json={
            "name": "Grocer Product",
            "category": "Veg",
            "price_per_unit": 1.0,
            "quantity_available": 10
        }
    )
    assert response.status_code == 403
