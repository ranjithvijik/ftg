"""SQLAlchemy database models."""
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, 
    ForeignKey, Text, Enum as SQLEnum
)
from sqlalchemy.orm import relationship
from app.database import Base
import enum


class UserRole(str, enum.Enum):
    """User role enumeration."""
    FARMER = "farmer"
    GROCER = "grocer"
    ADMIN = "admin"


class OrderStatus(str, enum.Enum):
    """Order status enumeration."""
    PENDING = "pending"
    CONFIRMED = "confirmed"
    FULFILLED = "fulfilled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class User(Base):
    """User model for farmers and grocers."""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(SQLEnum(UserRole), nullable=False)
    business_name = Column(String(255), nullable=False)
    phone = Column(String(20))
    address = Column(String(500))
    city = Column(String(100))
    state = Column(String(100))
    zip_code = Column(String(20))
    latitude = Column(Float)
    longitude = Column(Float)
    description = Column(Text)
    image_url = Column(String(500))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    products = relationship("Product", back_populates="farmer", cascade="all, delete-orphan")
    orders_as_grocer = relationship("Order", back_populates="grocer", foreign_keys="Order.grocer_id")
    orders_as_farmer = relationship("Order", back_populates="farmer", foreign_keys="Order.farmer_id")
    cart_items = relationship("CartItem", back_populates="grocer", cascade="all, delete-orphan")
    favorites = relationship("Favorite", back_populates="grocer", foreign_keys="Favorite.grocer_id", cascade="all, delete-orphan")


class Product(Base):
    """Product model for farm produce."""
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    category = Column(String(100), index=True)
    unit = Column(String(50), default="lb")  # lb, kg, bunch, each, etc.
    price_per_unit = Column(Float, nullable=False)
    quantity_available = Column(Integer, default=0)
    min_order_quantity = Column(Integer, default=1)
    is_organic = Column(Boolean, default=False)
    image_url = Column(String(500))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    farmer = relationship("User", back_populates="products")
    order_items = relationship("OrderItem", back_populates="product")
    cart_items = relationship("CartItem", back_populates="product", cascade="all, delete-orphan")


class Order(Base):
    """Order model for grocer purchases."""
    __tablename__ = "orders"
    
    id = Column(Integer, primary_key=True, index=True)
    grocer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    farmer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(SQLEnum(OrderStatus), default=OrderStatus.PENDING)
    subtotal = Column(Float, nullable=False)
    platform_fee = Column(Float, nullable=False)
    total = Column(Float, nullable=False)
    stripe_payment_intent_id = Column(String(255))
    delivery_address = Column(String(500))
    requested_delivery_date = Column(DateTime)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    grocer = relationship("User", back_populates="orders_as_grocer", foreign_keys=[grocer_id])
    farmer = relationship("User", back_populates="orders_as_farmer", foreign_keys=[farmer_id])
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    """Order item model for individual products in an order."""
    __tablename__ = "order_items"
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)
    
    # Relationships
    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")


class CartItem(Base):
    """Shopping cart item model."""
    __tablename__ = "cart_items"
    
    id = Column(Integer, primary_key=True, index=True)
    grocer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    grocer = relationship("User", back_populates="cart_items")
    product = relationship("Product", back_populates="cart_items")


class Favorite(Base):
    """Favorite farmers for grocers."""
    __tablename__ = "favorites"
    
    id = Column(Integer, primary_key=True, index=True)
    grocer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    farmer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    grocer = relationship("User", back_populates="favorites", foreign_keys=[grocer_id])
    farmer = relationship("User", foreign_keys=[farmer_id])
