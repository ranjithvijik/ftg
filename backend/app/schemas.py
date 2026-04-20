"""Pydantic schemas for request/response validation."""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field
from app.models import UserRole, OrderStatus


# ============== User Schemas ==============

class UserBase(BaseModel):
    """Base user schema."""
    email: EmailStr
    business_name: str = Field(..., min_length=2, max_length=255)
    role: UserRole
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


class UserCreate(UserBase):
    """Schema for user registration."""
    password: str = Field(..., min_length=8)


class UserUpdate(BaseModel):
    """Schema for user profile update."""
    business_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    zip_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


class UserResponse(UserBase):
    """Schema for user response."""
    id: int
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserPublic(BaseModel):
    """Public user info (for listings)."""
    id: int
    business_name: str
    city: Optional[str] = None
    state: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    
    class Config:
        from_attributes = True


# ============== Auth Schemas ==============

class LoginRequest(BaseModel):
    """Schema for login request."""
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    """Schema for token response."""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ============== Product Schemas ==============

class ProductBase(BaseModel):
    """Base product schema."""
    name: str = Field(..., min_length=2, max_length=255)
    description: Optional[str] = None
    category: str = Field(..., min_length=2, max_length=100)
    unit: str = Field(default="lb", max_length=50)
    price_per_unit: float = Field(..., gt=0)
    quantity_available: int = Field(default=0, ge=0)
    min_order_quantity: int = Field(default=1, ge=1)
    is_organic: bool = False
    image_url: Optional[str] = None


class ProductCreate(ProductBase):
    """Schema for product creation."""
    pass


class ProductUpdate(BaseModel):
    """Schema for product update."""
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    unit: Optional[str] = None
    price_per_unit: Optional[float] = None
    quantity_available: Optional[int] = None
    min_order_quantity: Optional[int] = None
    is_organic: Optional[bool] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None


class ProductResponse(ProductBase):
    """Schema for product response."""
    id: int
    farmer_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    farmer: Optional[UserPublic] = None
    
    class Config:
        from_attributes = True


# ============== Cart Schemas ==============

class CartItemCreate(BaseModel):
    """Schema for adding item to cart."""
    product_id: int
    quantity: int = Field(..., ge=1)


class CartItemUpdate(BaseModel):
    """Schema for updating cart item."""
    quantity: int = Field(..., ge=1)


class CartItemResponse(BaseModel):
    """Schema for cart item response."""
    id: int
    product_id: int
    quantity: int
    product: ProductResponse
    
    class Config:
        from_attributes = True


class CartResponse(BaseModel):
    """Schema for full cart response."""
    items: List[CartItemResponse]
    subtotal: float
    item_count: int


# ============== Order Schemas ==============

class OrderItemCreate(BaseModel):
    """Schema for order item creation."""
    product_id: int
    quantity: int = Field(..., ge=1)


class OrderItemResponse(BaseModel):
    """Schema for order item response."""
    id: int
    product_id: int
    quantity: int
    unit_price: float
    total_price: float
    product: Optional[ProductResponse] = None
    
    class Config:
        from_attributes = True


class OrderCreate(BaseModel):
    """Schema for order creation."""
    farmer_id: int
    items: List[OrderItemCreate]
    delivery_address: Optional[str] = None
    requested_delivery_date: Optional[datetime] = None
    notes: Optional[str] = None


class OrderUpdate(BaseModel):
    """Schema for order status update."""
    status: OrderStatus


class OrderResponse(BaseModel):
    """Schema for order response."""
    id: int
    grocer_id: int
    farmer_id: int
    status: OrderStatus
    subtotal: float
    platform_fee: float
    total: float
    stripe_payment_intent_id: Optional[str] = None
    delivery_address: Optional[str] = None
    requested_delivery_date: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse] = []
    grocer: Optional[UserPublic] = None
    farmer: Optional[UserPublic] = None
    
    class Config:
        from_attributes = True


# ============== Payment Schemas ==============

class PaymentIntentCreate(BaseModel):
    """Schema for creating payment intent."""
    order_id: int


class PaymentIntentResponse(BaseModel):
    """Schema for payment intent response."""
    client_secret: str
    payment_intent_id: str


# ============== Favorite Schemas ==============

class FavoriteCreate(BaseModel):
    """Schema for adding favorite."""
    farmer_id: int


class FavoriteResponse(BaseModel):
    """Schema for favorite response."""
    id: int
    farmer_id: int
    farmer: UserPublic
    created_at: datetime
    
    class Config:
        from_attributes = True


# ============== Health Schemas ==============

class HealthResponse(BaseModel):
    """Schema for health check response."""
    status: str
    version: str
    database: str
    timestamp: datetime
