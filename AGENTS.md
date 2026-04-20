# Farm to Grocer — AGENTS.md

> **Agentic AI Foundation Standard v1.0**
> Compatible with: Cursor, GitHub Copilot, Windsurf, Zed, OpenAI Codex, Google Jules, Amp, Factory
> **Claude Code Users:** Copy this file to `CLAUDE.md` in your project root

---

## Project Overview

**Name:** Farm to Grocer

**Description:** B2B marketplace connecting local farmers directly with grocery stores, restaurants, and food businesses

**Core Problem:** Farmers struggle to find reliable buyers; grocers lack access to fresh local produce; traditional supply chains add unnecessary costs

**Target Users:** 

- **Farmers:** Small to medium local farms wanting direct sales channels
- **Grocers:** Grocery stores, restaurants, food businesses seeking local produce

**Core Features:**

1. Farmers list products with images, descriptions, pricing, and inventory
2. Grocers browse, search, filter, and order from multiple farms
3. Order management workflow (place → confirm → fulfill → complete)
4. Secure Stripe payment processing with platform fees
5. Email notifications for order updates

**Monetization:** 5% platform fee on each transaction via Stripe

### Success Criteria

- Farmer can register, list products, and manage inventory
- Grocer can browse farms, add to cart, and checkout
- Orders flow through confirm → fulfill → complete lifecycle
- Stripe payments process successfully
- Email notifications send on order events
- Deploys successfully to Railway/Render

---

## Tech Stack


| Layer        | Technology          | Version     | Purpose              |
| ------------ | ------------------- | ----------- | -------------------- |
| Frontend     | React + Vite        | 18.x + 5.x  | UI Framework         |
| Styling      | Tailwind CSS        | 3.x         | Utility-first CSS    |
| Backend      | Python FastAPI      | 0.109+      | REST API             |
| Database     | SQLite + SQLAlchemy | 3.x + 2.x   | Data persistence     |
| Auth         | JWT                 | python-jose | Authentication       |
| Payments     | Stripe              | 7.x         | Payment processing   |
| Email        | Resend              | 0.7+        | Transactional emails |
| File Storage | Local/Cloudinary    | -           | Product images       |
| Container    | Docker              | Latest      | Deployment           |


---

## Project Structure

```
farm-to-grocer/
├── AGENTS.md                    # This file
├── README.md                    # Human documentation
├── docker-compose.yml           # Container orchestration
├── .env.example                 # Environment template
├── .gitignore                   # Git ignore rules
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Configuration
│   │   ├── database.py          # Database connection
│   │   ├── models.py            # SQLAlchemy models
│   │   ├── schemas.py           # Pydantic schemas
│   │   ├── auth.py              # JWT authentication
│   │   ├── dependencies.py      # Dependency injection
│   │   ├── email_service.py     # Resend integration
│   │   └── routers/
│   │       ├── __init__.py
│   │       ├── auth.py          # Auth endpoints
│   │       ├── users.py         # User management
│   │       ├── products.py      # Product CRUD
│   │       ├── orders.py        # Order management
│   │       ├── cart.py          # Shopping cart
│   │       ├── payments.py      # Stripe integration
│   │       └── health.py        # Health monitoring
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py
│       ├── test_auth.py
│       ├── test_products.py
│       └── test_orders.py
│
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/
│       │   └── client.js
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── CartContext.jsx
│       ├── components/
│       │   ├── Layout.jsx
│       │   ├── Navbar.jsx
│       │   ├── ProductCard.jsx
│       │   ├── CartDrawer.jsx
│       │   ├── OrderCard.jsx
│       │   └── ProtectedRoute.jsx
│       └── pages/
│           ├── Home.jsx
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── farmer/
│           │   ├── Dashboard.jsx
│           │   ├── Products.jsx
│           │   ├── ProductForm.jsx
│           │   └── Orders.jsx
│           └── grocer/
│               ├── Browse.jsx
│               ├── FarmDetail.jsx
│               ├── Cart.jsx
│               ├── Checkout.jsx
│               ├── OrderSuccess.jsx
│               └── Orders.jsx
│
└── deploy/
    ├── railway.json
    ├── render.yaml
    └── fly.toml
```

---

## Architecture Diagrams

### System Architecture

```mermaid
graph TB
    subgraph Frontend
        UI[React App]
        AUTH_CTX[Auth Context]
        CART_CTX[Cart Context]
    end
    
    subgraph Backend
        API[FastAPI Server]
        AUTH[JWT Auth]
        DB[(SQLite)]
    end
    
    subgraph External
        STRIPE[Stripe API]
        RESEND[Resend Email]
        STORAGE[Image Storage]
    end
    
    UI --> AUTH_CTX
    UI --> CART_CTX
    UI -->|REST API| API
    API --> AUTH
    API --> DB
    API --> STRIPE
    API --> RESEND
    API --> STORAGE
```



### Database ERD

```mermaid
erDiagram
    USER ||--o{ PRODUCT : "farmer lists"
    USER ||--o{ ORDER : "grocer places"
    USER ||--o{ ORDER : "farmer receives"
    USER ||--o{ CART_ITEM : "grocer has"
    USER ||--o{ FAVORITE : "grocer saves"
    PRODUCT ||--o{ ORDER_ITEM : contains
    PRODUCT ||--o{ CART_ITEM : contains
    ORDER ||--|{ ORDER_ITEM : contains
    
    USER {
        int id PK
        string email UK
        string password_hash
        string role "farmer|grocer"
        string business_name
        string phone
        string address
        string city
        string state
        string zip_code
        float latitude
        float longitude
        string description
        string image_url
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    PRODUCT {
        int id PK
        int farmer_id FK
        string name
        string description
        string category
        string unit "lb|kg|bunch|each"
        float price_per_unit
        int quantity_available
        int min_order_quantity
        boolean is_organic
        string image_url
        boolean is_active
        datetime created_at
        datetime updated_at
    }
    
    ORDER {
        int id PK
        int grocer_id FK
        int farmer_id FK
        string status "pending|confirmed|fulfilled|completed|cancelled"
        float subtotal
        float platform_fee
        float total
        string stripe_payment_intent_id
        string delivery_address
        datetime requested_delivery_date
        text notes
        datetime created_at
        datetime updated_at
    }
    
    ORDER_ITEM {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        float unit_price
        float total_price
    }
    
    CART_ITEM {
        int id PK
        int grocer_id FK
        int product_id FK
        int quantity
        datetime created_at
    }
    
    FAVORITE {
        int id PK
        int grocer_id FK
        int farmer_id FK
        datetime created_at
    }
```



### User Flow

```mermaid
flowchart TD
    A[Landing Page] --> B{Has Account?}
    B -->|No| C[Register]
    C --> D{Select Role}
    D -->|Farmer| E[Farmer Dashboard]
    D -->|Grocer| F[Browse Farms]
    B -->|Yes| G[Login]
    G --> H{User Role?}
    H -->|Farmer| E
    H -->|Grocer| F
    
    E --> I[Manage Products]
    E --> J[View Orders]
    J --> K[Confirm Order]
    K --> L[Fulfill Order]
    
    F --> M[View Farm Products]
    M --> N[Add to Cart]
    N --> O[Checkout]
    O --> P[Stripe Payment]
    P --> Q[Order Placed]
    Q --> R[Track Order Status]
```



### Order State Machine

```mermaid
stateDiagram-v2
    [*] --> Pending: Grocer places order
    Pending --> Confirmed: Farmer confirms
    Pending --> Cancelled: Farmer/Grocer cancels
    Confirmed --> Fulfilled: Farmer marks ready
    Fulfilled --> Completed: Grocer confirms receipt
    Confirmed --> Cancelled: Farmer cancels
    Cancelled --> [*]
    Completed --> [*]
```



---

## Development Environment

### Prerequisites

- Python 3.11+
- Node.js 18+
- Docker & Docker Compose (optional)
- Stripe account (test mode)
- Resend account

### Local Setup

```bash
# Clone and enter directory
git clone <repo-url>
cd farm-to-grocer

# Copy environment file
cp .env.example .env
# Edit .env with your keys

# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

### Docker Setup

```bash
docker-compose up --build
```

---

## File Contents

**AGENT INSTRUCTION:** Create each file below at the specified path with the exact content provided. Do not modify, truncate, or summarize.

---

### `.gitignore`

```gitignore
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
venv/
ENV/
.env
*.db

# Node
node_modules/
dist/
.npm
*.log

# IDE
.idea/
.vscode/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Project
*.sqlite
uploads/
```

---

### `.env.example`

```env
# Application
APP_ENV=development
APP_SECRET_KEY=your-secret-key-generate-with-openssl-rand-hex-32
APP_NAME=Farm to Grocer
FRONTEND_URL=http://localhost:5173

# Database
DATABASE_URL=sqlite:///./farm_to_grocer.db

# JWT
JWT_SECRET_KEY=your-jwt-secret-key-generate-with-openssl-rand-hex-32
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
PLATFORM_FEE_PERCENT=5

# Resend
RESEND_API_KEY=re_your_resend_api_key
FROM_EMAIL=orders@yourdomain.com

# Frontend (Vite)
VITE_API_URL=http://localhost:8000
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
```

---

### `docker-compose.yml`

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - APP_ENV=development
      - APP_SECRET_KEY=${APP_SECRET_KEY}
      - DATABASE_URL=sqlite:///./farm_to_grocer.db
      - JWT_SECRET_KEY=${JWT_SECRET_KEY}
      - JWT_ALGORITHM=HS256
      - JWT_EXPIRATION_HOURS=24
      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
      - STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET}
      - PLATFORM_FEE_PERCENT=5
      - RESEND_API_KEY=${RESEND_API_KEY}
      - FROM_EMAIL=${FROM_EMAIL}
      - FRONTEND_URL=http://localhost:5173
    volumes:
      - ./backend:/app
      - backend_data:/app/data
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "5173:5173"
    environment:
      - VITE_API_URL=http://localhost:8000
      - VITE_STRIPE_PUBLIC_KEY=${STRIPE_PUBLIC_KEY}
    volumes:
      - ./frontend:/app
      - /app/node_modules
    depends_on:
      - backend

volumes:
  backend_data:
```

---

### `README.md`

```markdown
# 🌾 Farm to Grocer

A B2B marketplace connecting local farmers directly with grocery stores, restaurants, and food businesses.

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Stripe account (test mode)
- Resend account

### Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd farm-to-grocer
```

1. **Configure environment**
  ```bash
   cp .env.example .env
   # Edit .env with your API keys
  ```
2. **Start backend**
  ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload
  ```
3. **Start frontend** (new terminal)
  ```bash
   cd frontend
   npm install
   npm run dev
  ```
4. **Open browser**
  - Frontend: [http://localhost:5173](http://localhost:5173)
  - API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Docker Setup

```bash
docker-compose up --build
```

## 📋 Features

### For Farmers

- Product catalog management
- Inventory tracking
- Order management dashboard
- Revenue from direct sales

### For Grocers

- Browse local farms
- Search and filter products
- Multi-farm shopping cart
- Order history and tracking

## 🔧 API Endpoints


| Method | Endpoint                | Description             |
| ------ | ----------------------- | ----------------------- |
| POST   | /auth/register          | Register new user       |
| POST   | /auth/login             | Login user              |
| GET    | /products               | List all products       |
| POST   | /products               | Create product (farmer) |
| GET    | /orders                 | List orders             |
| POST   | /orders                 | Create order (grocer)   |
| POST   | /payments/create-intent | Create payment intent   |


## 💳 Test Cards


| Card Number         | Result   |
| ------------------- | -------- |
| 4242 4242 4242 4242 | Success  |
| 4000 0000 0000 0002 | Declined |


## 📄 License

MIT

```

---

### `backend/Dockerfile`

```dockerfile
FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

### `backend/requirements.txt`

```
fastapi==0.109.0
uvicorn[standard]==0.27.0
sqlalchemy==2.0.25
pydantic==2.5.3
pydantic-settings==2.1.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
stripe==7.12.0
resend==0.7.0
httpx==0.26.0
pytest==7.4.4
pytest-asyncio==0.23.3
python-dotenv==1.0.0
aiosqlite==0.19.0
```

---

### `backend/app/__init__.py`

```python
"""Farm to Grocer Backend Application"""
__version__ = "1.0.0"
```

---

### `backend/app/config.py`

```python
"""Application configuration using Pydantic Settings."""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Application
    app_env: str = "development"
    app_secret_key: str = "change-me-in-production"
    app_name: str = "Farm to Grocer"
    frontend_url: str = "http://localhost:5173"
    
    # Database
    database_url: str = "sqlite:///./farm_to_grocer.db"
    
    # JWT
    jwt_secret_key: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expiration_hours: int = 24
    
    # Stripe
    stripe_secret_key: str = ""
    stripe_public_key: str = ""
    stripe_webhook_secret: str = ""
    platform_fee_percent: float = 5.0
    
    # Resend
    resend_api_key: str = ""
    from_email: str = "orders@example.com"
    
    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


settings = get_settings()
```

---

### `backend/app/database.py`

```python
"""Database configuration and session management."""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings

# Create engine with SQLite-specific settings
connect_args = {"check_same_thread": False} if "sqlite" in settings.database_url else {}
engine = create_engine(settings.database_url, connect_args=connect_args)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()


def get_db():
    """Dependency to get database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database tables."""
    from app import models  # noqa: F401
    Base.metadata.create_all(bind=engine)
```

---

### `backend/app/models.py`

```python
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
    orders_as_grocer = relationship("Order", foreign_keys="Order.grocer_id", back_populates="grocer")
    orders_as_farmer = relationship("Order", foreign_keys="Order.farmer_id", back_populates="farmer")
    cart_items = relationship("CartItem", back_populates="grocer", cascade="all, delete-orphan")
    favorites = relationship("Favorite", back_populates="grocer", cascade="all, delete-orphan")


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
    grocer = relationship("User", foreign_keys=[grocer_id], back_populates="orders_as_grocer")
    farmer = relationship("User", foreign_keys=[farmer_id], back_populates="orders_as_farmer")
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
    grocer = relationship("User", back_populates="favorites")
```

---

### `backend/app/schemas.py`

```python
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
```

---

### `backend/app/auth.py`

```python
"""JWT authentication utilities."""
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from app.config import settings

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Hash a password."""
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token."""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=settings.jwt_expiration_hours)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.jwt_secret_key, 
        algorithm=settings.jwt_algorithm
    )
    return encoded_jwt


def decode_access_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT access token."""
    try:
        payload = jwt.decode(
            token, 
            settings.jwt_secret_key, 
            algorithms=[settings.jwt_algorithm]
        )
        return payload
    except JWTError:
        return None
```

---

### `backend/app/dependencies.py`

```python
"""FastAPI dependencies for authentication and authorization."""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth import decode_access_token
from app.models import User, UserRole

# Security scheme
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Get the current authenticated user."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    token = credentials.credentials
    payload = decode_access_token(token)
    
    if payload is None:
        raise credentials_exception
    
    user_id: int = payload.get("sub")
    if user_id is None:
        raise credentials_exception
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise credentials_exception
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated"
        )
    
    return user


async def get_current_farmer(
    current_user: User = Depends(get_current_user)
) -> User:
    """Ensure current user is a farmer."""
    if current_user.role != UserRole.FARMER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only farmers can access this resource"
        )
    return current_user


async def get_current_grocer(
    current_user: User = Depends(get_current_user)
) -> User:
    """Ensure current user is a grocer."""
    if current_user.role != UserRole.GROCER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only grocers can access this resource"
        )
    return current_user
```

---

### `backend/app/email_service.py`

```python
"""Email service using Resend."""
import resend
from app.config import settings

# Initialize Resend
resend.api_key = settings.resend_api_key


def send_order_confirmation_to_grocer(
    grocer_email: str,
    grocer_name: str,
    order_id: int,
    farmer_name: str,
    total: float
) -> bool:
    """Send order confirmation email to grocer."""
    if not settings.resend_api_key:
        print(f"[EMAIL SKIPPED] Order confirmation to {grocer_email}")
        return False
    
    try:
        resend.Emails.send({
            "from": settings.from_email,
            "to": grocer_email,
            "subject": f"Order #{order_id} Confirmed - Farm to Grocer",
            "html": f"""
            <h2>Order Confirmed!</h2>
            <p>Hi {grocer_name},</p>
            <p>Your order #{order_id} with <strong>{farmer_name}</strong> has been placed successfully.</p>
            <p><strong>Total:</strong> ${total:.2f}</p>
            <p>You'll receive updates as the farmer processes your order.</p>
            <br>
            <p>Thank you for using Farm to Grocer!</p>
            """
        })
        return True
    except Exception as e:
        print(f"[EMAIL ERROR] {e}")
        return False


def send_new_order_to_farmer(
    farmer_email: str,
    farmer_name: str,
    order_id: int,
    grocer_name: str,
    total: float
) -> bool:
    """Send new order notification to farmer."""
    if not settings.resend_api_key:
        print(f"[EMAIL SKIPPED] New order notification to {farmer_email}")
        return False
    
    try:
        resend.Emails.send({
            "from": settings.from_email,
            "to": farmer_email,
            "subject": f"New Order #{order_id} - Farm to Grocer",
            "html": f"""
            <h2>New Order Received!</h2>
            <p>Hi {farmer_name},</p>
            <p>You have a new order from <strong>{grocer_name}</strong>.</p>
            <p><strong>Order ID:</strong> #{order_id}</p>
            <p><strong>Total:</strong> ${total:.2f}</p>
            <p>Please log in to confirm and fulfill this order.</p>
            <br>
            <p>Thank you for using Farm to Grocer!</p>
            """
        })
        return True
    except Exception as e:
        print(f"[EMAIL ERROR] {e}")
        return False


def send_order_status_update(
    email: str,
    name: str,
    order_id: int,
    new_status: str
) -> bool:
    """Send order status update email."""
    if not settings.resend_api_key:
        print(f"[EMAIL SKIPPED] Status update to {email}")
        return False
    
    status_messages = {
        "confirmed": "Your order has been confirmed by the farmer and is being prepared.",
        "fulfilled": "Your order is ready for pickup/delivery!",
        "completed": "Your order has been marked as completed. Thank you!",
        "cancelled": "Your order has been cancelled."
    }
    
    message = status_messages.get(new_status, f"Your order status has been updated to: {new_status}")
    
    try:
        resend.Emails.send({
            "from": settings.from_email,
            "to": email,
            "subject": f"Order #{order_id} Update - Farm to Grocer",
            "html": f"""
            <h2>Order Status Update</h2>
            <p>Hi {name},</p>
            <p><strong>Order #{order_id}</strong></p>
            <p>{message}</p>
            <br>
            <p>Thank you for using Farm to Grocer!</p>
            """
        })
        return True
    except Exception as e:
        print(f"[EMAIL ERROR] {e}")
        return False
```

---

### `backend/app/routers/__init__.py`

```python
"""API routers package."""
from app.routers import auth, users, products, orders, cart, payments, health

__all__ = ["auth", "users", "products", "orders", "cart", "payments", "health"]
```

---

### `backend/app/routers/auth.py`

```python
"""Authentication endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import UserCreate, UserResponse, LoginRequest, TokenResponse
from app.auth import get_password_hash, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user (farmer or grocer)."""
    # Check if email already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    user = User(
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        role=user_data.role,
        business_name=user_data.business_name,
        phone=user_data.phone,
        address=user_data.address,
        city=user_data.city,
        state=user_data.state,
        zip_code=user_data.zip_code,
        latitude=user_data.latitude,
        longitude=user_data.longitude,
        description=user_data.description,
        image_url=user_data.image_url
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Generate token
    access_token = create_access_token(data={"sub": user.id})
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )


@router.post("/login", response_model=TokenResponse)
async def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    """Login with email and password."""
    # Find user
    user = db.query(User).filter(User.email == login_data.email).first()
    
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated"
        )
    
    # Generate token
    access_token = create_access_token(data={"sub": user.id})
    
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )
```

---

### `backend/app/routers/users.py`

```python
"""User management endpoints."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, UserRole, Favorite
from app.schemas import (
    UserResponse, UserUpdate, UserPublic, 
    FavoriteCreate, FavoriteResponse
)
from app.dependencies import get_current_user, get_current_grocer

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Get current user's profile."""
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_current_user_profile(
    user_data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update current user's profile."""
    update_data = user_data.model_dump(exclude_unset=True)
    
    for field, value in update_data.items():
        setattr(current_user, field, value)
    
    db.commit()
    db.refresh(current_user)
    
    return current_user


@router.get("/farmers", response_model=List[UserPublic])
async def list_farmers(
    city: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """List all active farmers (public endpoint for browsing)."""
    query = db.query(User).filter(
        User.role == UserRole.FARMER,
        User.is_active == True
    )
    
    if city:
        query = query.filter(User.city.ilike(f"%{city}%"))
    
    if state:
        query = query.filter(User.state.ilike(f"%{state}%"))
    
    if search:
        query = query.filter(User.business_name.ilike(f"%{search}%"))
    
    farmers = query.offset(skip).limit(limit).all()
    return farmers


@router.get("/farmers/{farmer_id}", response_model=UserPublic)
async def get_farmer(farmer_id: int, db: Session = Depends(get_db)):
    """Get a specific farmer's public profile."""
    farmer = db.query(User).filter(
        User.id == farmer_id,
        User.role == UserRole.FARMER,
        User.is_active == True
    ).first()
    
    if not farmer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farmer not found"
        )
    
    return farmer


# ============== Favorites ==============

@router.get("/favorites", response_model=List[FavoriteResponse])
async def list_favorites(
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """List grocer's favorite farmers."""
    favorites = db.query(Favorite).filter(
        Favorite.grocer_id == current_user.id
    ).all()
    
    # Load farmer data
    for fav in favorites:
        fav.farmer = db.query(User).filter(User.id == fav.farmer_id).first()
    
    return favorites


@router.post("/favorites", response_model=FavoriteResponse, status_code=status.HTTP_201_CREATED)
async def add_favorite(
    favorite_data: FavoriteCreate,
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Add a farmer to favorites."""
    # Check farmer exists
    farmer = db.query(User).filter(
        User.id == favorite_data.farmer_id,
        User.role == UserRole.FARMER
    ).first()
    
    if not farmer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farmer not found"
        )
    
    # Check if already favorited
    existing = db.query(Favorite).filter(
        Favorite.grocer_id == current_user.id,
        Favorite.farmer_id == favorite_data.farmer_id
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Farmer already in favorites"
        )
    
    favorite = Favorite(
        grocer_id=current_user.id,
        farmer_id=favorite_data.farmer_id
    )
    
    db.add(favorite)
    db.commit()
    db.refresh(favorite)
    
    favorite.farmer = farmer
    return favorite


@router.delete("/favorites/{farmer_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_favorite(
    farmer_id: int,
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Remove a farmer from favorites."""
    favorite = db.query(Favorite).filter(
        Favorite.grocer_id == current_user.id,
        Favorite.farmer_id == farmer_id
    ).first()
    
    if not favorite:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Favorite not found"
        )
    
    db.delete(favorite)
    db.commit()
```

---

### `backend/app/routers/products.py`

```python
"""Product management endpoints."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import User, Product, UserRole
from app.schemas import ProductCreate, ProductUpdate, ProductResponse
from app.dependencies import get_current_user, get_current_farmer

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=List[ProductResponse])
async def list_products(
    farmer_id: Optional[int] = Query(None),
    category: Optional[str] = Query(None),
    is_organic: Optional[bool] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    search: Optional[str] = Query(None),
    in_stock: bool = Query(True),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """List products with optional filters."""
    query = db.query(Product).options(
        joinedload(Product.farmer)
    ).filter(Product.is_active == True)
    
    if farmer_id:
        query = query.filter(Product.farmer_id == farmer_id)
    
    if category:
        query = query.filter(Product.category.ilike(f"%{category}%"))
    
    if is_organic is not None:
        query = query.filter(Product.is_organic == is_organic)
    
    if min_price is not None:
        query = query.filter(Product.price_per_unit >= min_price)
    
    if max_price is not None:
        query = query.filter(Product.price_per_unit <= max_price)
    
    if search:
        query = query.filter(Product.name.ilike(f"%{search}%"))
    
    if in_stock:
        query = query.filter(Product.quantity_available > 0)
    
    products = query.offset(skip).limit(limit).all()
    return products


@router.get("/categories", response_model=List[str])
async def list_categories(db: Session = Depends(get_db)):
    """List all unique product categories."""
    categories = db.query(Product.category).filter(
        Product.is_active == True
    ).distinct().all()
    return [c[0] for c in categories if c[0]]


@router.get("/my-products", response_model=List[ProductResponse])
async def list_my_products(
    current_user: User = Depends(get_current_farmer),
    db: Session = Depends(get_db)
):
    """List current farmer's products."""
    products = db.query(Product).filter(
        Product.farmer_id == current_user.id
    ).all()
    return products


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get a specific product."""
    product = db.query(Product).options(
        joinedload(Product.farmer)
    ).filter(Product.id == product_id).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    return product


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product_data: ProductCreate,
    current_user: User = Depends(get_current_farmer),
    db: Session = Depends(get_db)
):
    """Create a new product (farmers only)."""
    product = Product(
        farmer_id=current_user.id,
        **product_data.model_dump()
    )
    
    db.add(product)
    db.commit()
    db.refresh(product)
    
    return product


@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    product_data: ProductUpdate,
    current_user: User = Depends(get_current_farmer),
    db: Session = Depends(get_db)
):
    """Update a product (owner only)."""
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.farmer_id == current_user.id
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found or not owned by you"
        )
    
    update_data = product_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)
    
    db.commit()
    db.refresh(product)
    
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: int,
    current_user: User = Depends(get_current_farmer),
    db: Session = Depends(get_db)
):
    """Delete a product (soft delete - sets is_active to False)."""
    product = db.query(Product).filter(
        Product.id == product_id,
        Product.farmer_id == current_user.id
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found or not owned by you"
        )
    
    product.is_active = False
    db.commit()
```

---

### `backend/app/routers/cart.py`

```python
"""Shopping cart endpoints."""
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import User, Product, CartItem
from app.schemas import CartItemCreate, CartItemUpdate, CartItemResponse, CartResponse
from app.dependencies import get_current_grocer

router = APIRouter(prefix="/cart", tags=["Cart"])


@router.get("", response_model=CartResponse)
async def get_cart(
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Get current user's cart."""
    cart_items = db.query(CartItem).options(
        joinedload(CartItem.product).joinedload(Product.farmer)
    ).filter(
        CartItem.grocer_id == current_user.id
    ).all()
    
    subtotal = sum(
        item.quantity * item.product.price_per_unit 
        for item in cart_items
    )
    
    return CartResponse(
        items=[CartItemResponse.model_validate(item) for item in cart_items],
        subtotal=round(subtotal, 2),
        item_count=len(cart_items)
    )


@router.post("", response_model=CartItemResponse, status_code=status.HTTP_201_CREATED)
async def add_to_cart(
    item_data: CartItemCreate,
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Add item to cart."""
    # Check product exists and is available
    product = db.query(Product).filter(
        Product.id == item_data.product_id,
        Product.is_active == True
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    if product.quantity_available < item_data.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {product.quantity_available} units available"
        )
    
    if item_data.quantity < product.min_order_quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Minimum order quantity is {product.min_order_quantity}"
        )
    
    # Check if item already in cart
    existing_item = db.query(CartItem).filter(
        CartItem.grocer_id == current_user.id,
        CartItem.product_id == item_data.product_id
    ).first()
    
    if existing_item:
        existing_item.quantity += item_data.quantity
        db.commit()
        db.refresh(existing_item)
        existing_item.product = product
        return existing_item
    
    # Create new cart item
    cart_item = CartItem(
        grocer_id=current_user.id,
        product_id=item_data.product_id,
        quantity=item_data.quantity
    )
    
    db.add(cart_item)
    db.commit()
    db.refresh(cart_item)
    
    cart_item.product = product
    return cart_item


@router.put("/{item_id}", response_model=CartItemResponse)
async def update_cart_item(
    item_id: int,
    item_data: CartItemUpdate,
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Update cart item quantity."""
    cart_item = db.query(CartItem).options(
        joinedload(CartItem.product)
    ).filter(
        CartItem.id == item_id,
        CartItem.grocer_id == current_user.id
    ).first()
    
    if not cart_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )
    
    if cart_item.product.quantity_available < item_data.quantity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {cart_item.product.quantity_available} units available"
        )
    
    cart_item.quantity = item_data.quantity
    db.commit()
    db.refresh(cart_item)
    
    return cart_item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_from_cart(
    item_id: int,
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Remove item from cart."""
    cart_item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.grocer_id == current_user.id
    ).first()
    
    if not cart_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )
    
    db.delete(cart_item)
    db.commit()


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def clear_cart(
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Clear all items from cart."""
    db.query(CartItem).filter(
        CartItem.grocer_id == current_user.id
    ).delete()
    db.commit()
```

---

### `backend/app/routers/orders.py`

```python
"""Order management endpoints."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import User, Product, Order, OrderItem, CartItem, OrderStatus, UserRole
from app.schemas import OrderCreate, OrderUpdate, OrderResponse
from app.dependencies import get_current_user, get_current_grocer, get_current_farmer
from app.email_service import (
    send_order_confirmation_to_grocer,
    send_new_order_to_farmer,
    send_order_status_update
)
from app.config import settings

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("", response_model=List[OrderResponse])
async def list_orders(
    status_filter: Optional[OrderStatus] = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List orders for current user (as grocer or farmer)."""
    query = db.query(Order).options(
        joinedload(Order.items).joinedload(OrderItem.product),
        joinedload(Order.grocer),
        joinedload(Order.farmer)
    )
    
    if current_user.role == UserRole.GROCER:
        query = query.filter(Order.grocer_id == current_user.id)
    else:
        query = query.filter(Order.farmer_id == current_user.id)
    
    if status_filter:
        query = query.filter(Order.status == status_filter)
    
    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific order."""
    order = db.query(Order).options(
        joinedload(Order.items).joinedload(OrderItem.product),
        joinedload(Order.grocer),
        joinedload(Order.farmer)
    ).filter(Order.id == order_id).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Check access
    if order.grocer_id != current_user.id and order.farmer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view this order"
        )
    
    return order


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    order_data: OrderCreate,
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Create a new order from cart items for a specific farmer."""
    # Verify farmer exists
    farmer = db.query(User).filter(
        User.id == order_data.farmer_id,
        User.role == UserRole.FARMER,
        User.is_active == True
    ).first()
    
    if not farmer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farmer not found"
        )
    
    # Validate and calculate order items
    order_items = []
    subtotal = 0
    
    for item_data in order_data.items:
        product = db.query(Product).filter(
            Product.id == item_data.product_id,
            Product.farmer_id == order_data.farmer_id,
            Product.is_active == True
        ).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product {item_data.product_id} not found or not from this farmer"
            )
        
        if product.quantity_available < item_data.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for {product.name}"
            )
        
        item_total = product.price_per_unit * item_data.quantity
        subtotal += item_total
        
        order_items.append({
            "product": product,
            "quantity": item_data.quantity,
            "unit_price": product.price_per_unit,
            "total_price": item_total
        })
    
    # Calculate fees
    platform_fee = round(subtotal * (settings.platform_fee_percent / 100), 2)
    total = round(subtotal + platform_fee, 2)
    
    # Create order
    order = Order(
        grocer_id=current_user.id,
        farmer_id=order_data.farmer_id,
        subtotal=round(subtotal, 2),
        platform_fee=platform_fee,
        total=total,
        delivery_address=order_data.delivery_address or current_user.address,
        requested_delivery_date=order_data.requested_delivery_date,
        notes=order_data.notes
    )
    
    db.add(order)
    db.flush()  # Get order ID
    
    # Create order items and update inventory
    for item in order_items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item["product"].id,
            quantity=item["quantity"],
            unit_price=item["unit_price"],
            total_price=item["total_price"]
        )
        db.add(order_item)
        
        # Reduce inventory
        item["product"].quantity_available -= item["quantity"]
    
    # Clear cart items for this farmer
    db.query(CartItem).filter(
        CartItem.grocer_id == current_user.id,
        CartItem.product_id.in_([item["product"].id for item in order_items])
    ).delete(synchronize_session=False)
    
    db.commit()
    db.refresh(order)
    
    # Load relationships for response
    order = db.query(Order).options(
        joinedload(Order.items).joinedload(OrderItem.product),
        joinedload(Order.grocer),
        joinedload(Order.farmer)
    ).filter(Order.id == order.id).first()
    
    # Send email notifications
    send_order_confirmation_to_grocer(
        current_user.email,
        current_user.business_name,
        order.id,
        farmer.business_name,
        total
    )
    
    send_new_order_to_farmer(
        farmer.email,
        farmer.business_name,
        order.id,
        current_user.business_name,
        total
    )
    
    return order


@router.put("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    status_data: OrderUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update order status (with role-based restrictions)."""
    order = db.query(Order).options(
        joinedload(Order.items).joinedload(OrderItem.product),
        joinedload(Order.grocer),
        joinedload(Order.farmer)
    ).filter(Order.id == order_id).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    new_status = status_data.status
    current_status = order.status
    
    # Validate status transitions based on role
    if current_user.role == UserRole.FARMER:
        if order.farmer_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not your order"
            )
        
        valid_transitions = {
            OrderStatus.PENDING: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
            OrderStatus.CONFIRMED: [OrderStatus.FULFILLED, OrderStatus.CANCELLED],
        }
    else:  # GROCER
        if order.grocer_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not your order"
            )
        
        valid_transitions = {
            OrderStatus.PENDING: [OrderStatus.CANCELLED],
            OrderStatus.FULFILLED: [OrderStatus.COMPLETED],
        }
    
    allowed = valid_transitions.get(current_status, [])
    if new_status not in allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot transition from {current_status.value} to {new_status.value}"
        )
    
    # Handle cancellation - restore inventory
    if new_status == OrderStatus.CANCELLED:
        for item in order.items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                product.quantity_available += item.quantity
    
    order.status = new_status
    db.commit()
    db.refresh(order)
    
    # Send status update email
    if current_user.role == UserRole.FARMER:
        send_order_status_update(
            order.grocer.email,
            order.grocer.business_name,
            order.id,
            new_status.value
        )
    else:
        send_order_status_update(
            order.farmer.email,
            order.farmer.business_name,
            order.id,
            new_status.value
        )
    
    return order
```

---

### `backend/app/routers/payments.py`

```python
"""Stripe payment endpoints."""
import stripe
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Order, OrderStatus
from app.schemas import PaymentIntentCreate, PaymentIntentResponse
from app.dependencies import get_current_grocer
from app.config import settings

router = APIRouter(prefix="/payments", tags=["Payments"])

# Initialize Stripe
stripe.api_key = settings.stripe_secret_key


@router.post("/create-intent", response_model=PaymentIntentResponse)
async def create_payment_intent(
    payment_data: PaymentIntentCreate,
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Create a Stripe payment intent for an order."""
    # Get order
    order = db.query(Order).filter(
        Order.id == payment_data.order_id,
        Order.grocer_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    if order.stripe_payment_intent_id:
        # Return existing payment intent
        try:
            intent = stripe.PaymentIntent.retrieve(order.stripe_payment_intent_id)
            return PaymentIntentResponse(
                client_secret=intent.client_secret,
                payment_intent_id=intent.id
            )
        except stripe.error.StripeError:
            pass  # Create new one if retrieval fails
    
    try:
        # Create payment intent
        intent = stripe.PaymentIntent.create(
            amount=int(order.total * 100),  # Convert to cents
            currency="usd",
            metadata={
                "order_id": order.id,
                "grocer_id": current_user.id,
                "farmer_id": order.farmer_id
            }
        )
        
        # Save payment intent ID
        order.stripe_payment_intent_id = intent.id
        db.commit()
        
        return PaymentIntentResponse(
            client_secret=intent.client_secret,
            payment_intent_id=intent.id
        )
    
    except stripe.error.StripeError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    """Handle Stripe webhook events."""
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    
    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, settings.stripe_webhook_secret
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")
    
    # Handle payment success
    if event["type"] == "payment_intent.succeeded":
        payment_intent = event["data"]["object"]
        order_id = payment_intent["metadata"].get("order_id")
        
        if order_id:
            order = db.query(Order).filter(Order.id == int(order_id)).first()
            if order and order.status == OrderStatus.PENDING:
                # Payment confirmed - order stays pending until farmer confirms
                pass
    
    # Handle payment failure
    elif event["type"] == "payment_intent.payment_failed":
        payment_intent = event["data"]["object"]
        order_id = payment_intent["metadata"].get("order_id")
        
        if order_id:
            order = db.query(Order).filter(Order.id == int(order_id)).first()
            if order:
                order.status = OrderStatus.CANCELLED
                db.commit()
    
    return {"status": "success"}


@router.get("/config")
async def get_stripe_config():
    """Get Stripe public key for frontend."""
    return {"public_key": settings.stripe_public_key}
```

---

### `backend/app/routers/health.py`

```python
"""Health check and monitoring endpoints."""
from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.schemas import HealthResponse
from app import __version__

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
async def health_check(db: Session = Depends(get_db)):
    """Health check endpoint for monitoring."""
    # Check database connection
    try:
        db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"
    
    return HealthResponse(
        status="healthy" if db_status == "healthy" else "degraded",
        version=__version__,
        database=db_status,
        timestamp=datetime.utcnow()
    )


@router.get("/")
async def root():
    """Root endpoint."""
    return {
        "name": "Farm to Grocer API",
        "version": __version__,
        "docs": "/docs"
    }
```

---

### `backend/app/main.py`

```python
"""FastAPI application entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import init_db
from app.routers import auth, users, products, orders, cart, payments, health

# Initialize FastAPI app
app = FastAPI(
    title="Farm to Grocer API",
    description="B2B marketplace connecting farmers with grocers",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173",
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(payments.router)


@app.on_event("startup")
async def startup_event():
    """Initialize database on startup."""
    init_db()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

---

### `backend/tests/__init__.py`

```python
"""Test package."""
```

---

### `backend/tests/conftest.py`

```python
"""Pytest fixtures for testing."""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db
from app.models import User, UserRole
from app.auth import get_password_hash, create_access_token

# Test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    """Override database dependency for testing."""
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(scope="function")
def db():
    """Create test database for each test."""
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    yield db
    db.close()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db):
    """Create test client."""
    return TestClient(app)


@pytest.fixture
def farmer_user(db):
    """Create a test farmer user."""
    user = User(
        email="farmer@test.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.FARMER,
        business_name="Test Farm",
        city="Portland",
        state="OR"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def grocer_user(db):
    """Create a test grocer user."""
    user = User(
        email="grocer@test.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.GROCER,
        business_name="Test Grocery",
        city="Portland",
        state="OR"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture
def farmer_token(farmer_user):
    """Create auth token for farmer."""
    return create_access_token(data={"sub": farmer_user.id})


@pytest.fixture
def grocer_token(grocer_user):
    """Create auth token for grocer."""
    return create_access_token(data={"sub": grocer_user.id})
```

---

### `backend/tests/test_auth.py`

```python
"""Tests for authentication endpoints."""
import pytest


def test_register_farmer(client):
    """Test farmer registration."""
    response = client.post("/auth/register", json={
        "email": "newfarm@test.com",
        "password": "password123",
        "role": "farmer",
        "business_name": "New Farm"
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "newfarm@test.com"
    assert data["user"]["role"] == "farmer"


def test_register_grocer(client):
    """Test grocer registration."""
    response = client.post("/auth/register", json={
        "email": "newgrocer@test.com",
        "password": "password123",
        "role": "grocer",
        "business_name": "New Grocery"
    })
    assert response.status_code == 201
    data = response.json()
    assert data["user"]["role"] == "grocer"


def test_register_duplicate_email(client, farmer_user):
    """Test registration with existing email fails."""
    response = client.post("/auth/register", json={
        "email": "farmer@test.com",
        "password": "password123",
        "role": "farmer",
        "business_name": "Another Farm"
    })
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"]


def test_login_success(client, farmer_user):
    """Test successful login."""
    response = client.post("/auth/login", json={
        "email": "farmer@test.com",
        "password": "password123"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data


def test_login_wrong_password(client, farmer_user):
    """Test login with wrong password."""
    response = client.post("/auth/login", json={
        "email": "farmer@test.com",
        "password": "wrongpassword"
    })
    assert response.status_code == 401


def test_login_nonexistent_user(client):
    """Test login with non-existent user."""
    response = client.post("/auth/login", json={
        "email": "nobody@test.com",
        "password": "password123"
    })
    assert response.status_code == 401
```

---

### `backend/tests/test_products.py`

```python
"""Tests for product endpoints."""
import pytest
from app.models import Product


def test_create_product(client, farmer_token, farmer_user, db):
    """Test product creation by farmer."""
    response = client.post(
        "/products",
        json={
            "name": "Organic Tomatoes",
            "description": "Fresh from the farm",
            "category": "Vegetables",
            "unit": "lb",
            "price_per_unit": 3.99,
            "quantity_available": 100,
            "is_organic": True
        },
        headers={"Authorization": f"Bearer {farmer_token}"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Organic Tomatoes"
    assert data["farmer_id"] == farmer_user.id


def test_create_product_as_grocer_fails(client, grocer_token):
    """Test that grocers cannot create products."""
    response = client.post(
        "/products",
        json={
            "name": "Test Product",
            "category": "Test",
            "price_per_unit": 1.00
        },
        headers={"Authorization": f"Bearer {grocer_token}"}
    )
    assert response.status_code == 403


def test_list_products(client, farmer_user, db):
    """Test listing products."""
    # Create test products
    product = Product(
        farmer_id=farmer_user.id,
        name="Test Apples",
        category="Fruits",
        price_per_unit=2.50,
        quantity_available=50
    )
    db.add(product)
    db.commit()
    
    response = client.get("/products")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1


def test_filter_products_by_category(client, farmer_user, db):
    """Test filtering products by category."""
    product = Product(
        farmer_id=farmer_user.id,
        name="Carrots",
        category="Vegetables",
        price_per_unit=1.50,
        quantity_available=30
    )
    db.add(product)
    db.commit()
    
    response = client.get("/products?category=Vegetables")
    assert response.status_code == 200
    data = response.json()
    assert all(p["category"] == "Vegetables" for p in data)


def test_update_product(client, farmer_token, farmer_user, db):
    """Test updating a product."""
    product = Product(
        farmer_id=farmer_user.id,
        name="Old Name",
        category="Test",
        price_per_unit=1.00,
        quantity_available=10
    )
    db.add(product)
    db.commit()
    
    response = client.put(
        f"/products/{product.id}",
        json={"name": "New Name", "price_per_unit": 2.00},
        headers={"Authorization": f"Bearer {farmer_token}"}
    )
    assert response.status_code == 200
    assert response.json()["name"] == "New Name"
    assert response.json()["price_per_unit"] == 2.00
```

---

### `backend/tests/test_orders.py`

```python
"""Tests for order endpoints."""
import pytest
from app.models import Product, Order, OrderStatus


def test_create_order(client, grocer_token, grocer_user, farmer_user, db):
    """Test order creation."""
    # Create product
    product = Product(
        farmer_id=farmer_user.id,
        name="Test Product",
        category="Test",
        price_per_unit=5.00,
        quantity_available=100
    )
    db.add(product)
    db.commit()
    
    response = client.post(
        "/orders",
        json={
            "farmer_id": farmer_user.id,
            "items": [
                {"product_id": product.id, "quantity": 10}
            ]
        },
        headers={"Authorization": f"Bearer {grocer_token}"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "pending"
    assert data["subtotal"] == 50.00
    assert len(data["items"]) == 1


def test_farmer_confirm_order(client, farmer_token, grocer_user, farmer_user, db):
    """Test farmer confirming an order."""
    # Create order
    order = Order(
        grocer_id=grocer_user.id,
        farmer_id=farmer_user.id,
        subtotal=50.00,
        platform_fee=2.50,
        total=52.50,
        status=OrderStatus.PENDING
    )
    db.add(order)
    db.commit()
    
    response = client.put(
        f"/orders/{order.id}/status",
        json={"status": "confirmed"},
        headers={"Authorization": f"Bearer {farmer_token}"}
    )
    assert response.status_code == 200
    assert response.json()["status"] == "confirmed"


def test_invalid_status_transition(client, grocer_token, grocer_user, farmer_user, db):
    """Test that invalid status transitions are rejected."""
    order = Order(
        grocer_id=grocer_user.id,
        farmer_id=farmer_user.id,
        subtotal=50.00,
        platform_fee=2.50,
        total=52.50,
        status=OrderStatus.PENDING
    )
    db.add(order)
    db.commit()
    
    # Grocer cannot confirm orders
    response = client.put(
        f"/orders/{order.id}/status",
        json={"status": "confirmed"},
        headers={"Authorization": f"Bearer {grocer_token}"}
    )
    assert response.status_code == 400
```

---

### `frontend/Dockerfile`

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

---

### `frontend/package.json`

```json
{
  "name": "farm-to-grocer-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0"
  },
  "dependencies": {
    "@stripe/react-stripe-js": "^2.4.0",
    "@stripe/stripe-js": "^2.4.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.21.3",
    "react-hot-toast": "^2.4.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.48",
    "@types/react-dom": "^18.2.18",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.17",
    "eslint": "^8.56.0",
    "eslint-plugin-react": "^7.33.2",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.5",
    "postcss": "^8.4.33",
    "tailwindcss": "^3.4.1",
    "vite": "^5.0.12"
  }
}
```

---

### `frontend/vite.config.js`

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
```

---

### `frontend/tailwind.config.js`

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        accent: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      }
    },
  },
  plugins: [],
}
```

---

### `frontend/postcss.config.js`

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

---

### `frontend/index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Farm to Grocer - Fresh Local Produce</title>
    <meta name="description" content="B2B marketplace connecting local farmers with grocery stores and restaurants" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

---

### `frontend/src/main.jsx`

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <App />
          <Toaster position="top-right" />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
```

---

### `frontend/src/index.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-gray-50 text-gray-900 antialiased;
  }
}

@layer components {
  .btn {
    @apply px-4 py-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2;
  }
  
  .btn-primary {
    @apply btn bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500;
  }
  
  .btn-secondary {
    @apply btn bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400;
  }
  
  .btn-accent {
    @apply btn bg-accent-500 text-white hover:bg-accent-600 focus:ring-accent-400;
  }
  
  .input {
    @apply w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent;
  }
  
  .card {
    @apply bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden;
  }
  
  .badge {
    @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium;
  }
  
  .badge-green {
    @apply badge bg-green-100 text-green-800;
  }
  
  .badge-yellow {
    @apply badge bg-yellow-100 text-yellow-800;
  }
  
  .badge-blue {
    @apply badge bg-blue-100 text-blue-800;
  }
  
  .badge-gray {
    @apply badge bg-gray-100 text-gray-800;
  }
}
```

---

### `frontend/src/App.jsx`

```jsx
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import FarmerDashboard from './pages/farmer/Dashboard'
import FarmerProducts from './pages/farmer/Products'
import FarmerProductForm from './pages/farmer/ProductForm'
import FarmerOrders from './pages/farmer/Orders'
import GrocerBrowse from './pages/grocer/Browse'
import GrocerFarmDetail from './pages/grocer/FarmDetail'
import GrocerCart from './pages/grocer/Cart'
import GrocerCheckout from './pages/grocer/Checkout'
import GrocerOrderSuccess from './pages/grocer/OrderSuccess'
import GrocerOrders from './pages/grocer/Orders'

function App() {
  return (
    <Layout>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Farmer routes */}
        <Route path="/farmer" element={<ProtectedRoute role="farmer" />}>
          <Route path="dashboard" element={<FarmerDashboard />} />
          <Route path="products" element={<FarmerProducts />} />
          <Route path="products/new" element={<FarmerProductForm />} />
          <Route path="products/:id/edit" element={<FarmerProductForm />} />
          <Route path="orders" element={<FarmerOrders />} />
        </Route>
        
        {/* Grocer routes */}
        <Route path="/grocer" element={<ProtectedRoute role="grocer" />}>
          <Route path="browse" element={<GrocerBrowse />} />
          <Route path="farm/:id" element={<GrocerFarmDetail />} />
          <Route path="cart" element={<GrocerCart />} />
          <Route path="checkout/:farmerId" element={<GrocerCheckout />} />
          <Route path="order-success/:orderId" element={<GrocerOrderSuccess />} />
          <Route path="orders" element={<GrocerOrders />} />
        </Route>
      </Routes>
    </Layout>
  )
}

export default App
```

---

### `frontend/src/api/client.js`

```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

class ApiClient {
  constructor() {
    this.baseUrl = API_URL
  }

  getToken() {
    return localStorage.getItem('token')
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`
    const token = this.getToken()

    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    if (response.status === 204) {
      return null
    }

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.detail || 'An error occurred')
    }

    return data
  }

  // Auth
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  }

  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  }

  // Users
  async getProfile() {
    return this.request('/users/me')
  }

  async updateProfile(data) {
    return this.request('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async listFarmers(params = {}) {
    const query = new URLSearchParams(params).toString()
    return this.request(`/users/farmers${query ? `?${query}` : ''}`)
  }

  async getFarmer(id) {
    return this.request(`/users/farmers/${id}`)
  }

  // Products
  async listProducts(params = {}) {
    const query = new URLSearchParams(params).toString()
    return this.request(`/products${query ? `?${query}` : ''}`)
  }

  async getProduct(id) {
    return this.request(`/products/${id}`)
  }

  async getMyProducts() {
    return this.request('/products/my-products')
  }

  async createProduct(data) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateProduct(id, data) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteProduct(id) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    })
  }

  async getCategories() {
    return this.request('/products/categories')
  }

  // Cart
  async getCart() {
    return this.request('/cart')
  }

  async addToCart(productId, quantity) {
    return this.request('/cart', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId, quantity }),
    })
  }

  async updateCartItem(itemId, quantity) {
    return this.request(`/cart/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    })
  }

  async removeFromCart(itemId) {
    return this.request(`/cart/${itemId}`, {
      method: 'DELETE',
    })
  }

  async clearCart() {
    return this.request('/cart', {
      method: 'DELETE',
    })
  }

  // Orders
  async listOrders(params = {}) {
    const query = new URLSearchParams(params).toString()
    return this.request(`/orders${query ? `?${query}` : ''}`)
  }

  async getOrder(id) {
    return this.request(`/orders/${id}`)
  }

  async createOrder(data) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateOrderStatus(id, status) {
    return this.request(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    })
  }

  // Payments
  async createPaymentIntent(orderId) {
    return this.request('/payments/create-intent', {
      method: 'POST',
      body: JSON.stringify({ order_id: orderId }),
    })
  }

  async getStripeConfig() {
    return this.request('/payments/config')
  }

  // Favorites
  async getFavorites() {
    return this.request('/users/favorites')
  }

  async addFavorite(farmerId) {
    return this.request('/users/favorites', {
      method: 'POST',
      body: JSON.stringify({ farmer_id: farmerId }),
    })
  }

  async removeFavorite(farmerId) {
    return this.request(`/users/favorites/${farmerId}`, {
      method: 'DELETE',
    })
  }
}

export const api = new ApiClient()
export default api
```

---

### `frontend/src/context/AuthContext.jsx`

```jsx
import { createContext, useContext, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      loadUser()
    } else {
      setLoading(false)
    }
  }, [])

  const loadUser = async () => {
    try {
      const userData = await api.getProfile()
      setUser(userData)
    } catch (error) {
      localStorage.removeItem('token')
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const data = await api.login(email, password)
    localStorage.setItem('token', data.access_token)
    setUser(data.user)
    
    // Redirect based on role
    if (data.user.role === 'farmer') {
      navigate('/farmer/dashboard')
    } else {
      navigate('/grocer/browse')
    }
    
    return data
  }

  const register = async (userData) => {
    const data = await api.register(userData)
    localStorage.setItem('token', data.access_token)
    setUser(data.user)
    
    // Redirect based on role
    if (data.user.role === 'farmer') {
      navigate('/farmer/dashboard')
    } else {
      navigate('/grocer/browse')
    }
    
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    navigate('/')
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isFarmer: user?.role === 'farmer',
    isGrocer: user?.role === 'grocer',
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
```

---

### `frontend/src/context/CartContext.jsx`

```jsx
import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/client'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], subtotal: 0, item_count: 0 })
  const [loading, setLoading] = useState(false)
  const { isGrocer, isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated && isGrocer) {
      loadCart()
    } else {
      setCart({ items: [], subtotal: 0, item_count: 0 })
    }
  }, [isAuthenticated, isGrocer])

  const loadCart = async () => {
    try {
      setLoading(true)
      const data = await api.getCart()
      setCart(data)
    } catch (error) {
      console.error('Failed to load cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (productId, quantity = 1) => {
    try {
      await api.addToCart(productId, quantity)
      await loadCart()
      toast.success('Added to cart!')
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }

  const updateQuantity = async (itemId, quantity) => {
    try {
      await api.updateCartItem(itemId, quantity)
      await loadCart()
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }

  const removeItem = async (itemId) => {
    try {
      await api.removeFromCart(itemId)
      await loadCart()
      toast.success('Removed from cart')
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }

  const clearCart = async () => {
    try {
      await api.clearCart()
      setCart({ items: [], subtotal: 0, item_count: 0 })
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }

  // Group cart items by farmer
  const getCartByFarmer = () => {
    const grouped = {}
    cart.items.forEach(item => {
      const farmerId = item.product.farmer_id
      const farmerName = item.product.farmer?.business_name || 'Unknown Farm'
      
      if (!grouped[farmerId]) {
        grouped[farmerId] = {
          farmerId,
          farmerName,
          items: [],
          subtotal: 0
        }
      }
      
      grouped[farmerId].items.push(item)
      grouped[farmerId].subtotal += item.quantity * item.product.price_per_unit
    })
    
    return Object.values(grouped)
  }

  const value = {
    cart,
    loading,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    loadCart,
    getCartByFarmer,
    itemCount: cart.item_count,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
```

---

### `frontend/src/components/Layout.jsx`

```jsx
import Navbar from './Navbar'

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer className="bg-gray-800 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">🌾 Farm to Grocer</h3>
              <p className="text-gray-400 text-sm">
                Connecting local farmers with grocery stores for fresher produce and fairer prices.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-4">For Farmers</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>List your products</li>
                <li>Manage inventory</li>
                <li>Receive orders directly</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-4">For Grocers</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>Browse local farms</li>
                <li>Order fresh produce</li>
                <li>Track deliveries</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-400 text-sm">
            © 2026 Farm to Grocer. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
```

---

### `frontend/src/components/Navbar.jsx`

```jsx
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout, isAuthenticated, isFarmer, isGrocer } = useAuth()
  const { itemCount } = useCart()
  const location = useLocation()

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">🌾</span>
              <span className="font-bold text-xl text-primary-700">Farm to Grocer</span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-primary"
                >
                  Get Started
                </Link>
              </>
            ) : isFarmer ? (
              <>
                <NavLink to="/farmer/dashboard" current={location.pathname}>
                  Dashboard
                </NavLink>
                <NavLink to="/farmer/products" current={location.pathname}>
                  Products
                </NavLink>
                <NavLink to="/farmer/orders" current={location.pathname}>
                  Orders
                </NavLink>
                <UserMenu user={user} onLogout={logout} />
              </>
            ) : isGrocer ? (
              <>
                <NavLink to="/grocer/browse" current={location.pathname}>
                  Browse
                </NavLink>
                <NavLink to="/grocer/orders" current={location.pathname}>
                  Orders
                </NavLink>
                <Link
                  to="/grocer/cart"
                  className="relative text-gray-600 hover:text-gray-900 px-3 py-2"
                >
                  🛒
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Link>
                <UserMenu user={user} onLogout={logout} />
              </>
            ) : null}
          </div>
        </div>
      </div>
    </nav>
  )
}

function NavLink({ to, current, children }) {
  const isActive = current.startsWith(to)
  return (
    <Link
      to={to}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        isActive
          ? 'text-primary-700 bg-primary-50'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }`}
    >
      {children}
    </Link>
  )
}

function UserMenu({ user, onLogout }) {
  return (
    <div className="relative group">
      <button className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 px-3 py-2">
        <span className="text-sm font-medium">{user.business_name}</span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 hidden group-hover:block">
        <button
          onClick={onLogout}
          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
        >
          Sign out
        </button>
      </div>
    </div>
  )
}
```

---

### `frontend/src/components/ProductCard.jsx`

```jsx
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useState } from 'react'

export default function ProductCard({ product, showFarmer = true }) {
  const { isGrocer } = useAuth()
  const { addToCart } = useCart()
  const [quantity, setQuantity] = useState(product.min_order_quantity || 1)
  const [adding, setAdding] = useState(false)

  const handleAddToCart = async () => {
    setAdding(true)
    try {
      await addToCart(product.id, quantity)
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="card hover:shadow-md transition-shadow">
      {/* Product Image */}
      <div className="aspect-square bg-gray-100 relative">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            🥬
          </div>
        )}
        {product.is_organic && (
          <span className="absolute top-2 left-2 badge-green">
            🌿 Organic
          </span>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-900">{product.name}</h3>
        
        {showFarmer && product.farmer && (
          <p className="text-sm text-gray-500 mt-1">
            {product.farmer.business_name}
          </p>
        )}

        <div className="flex items-baseline mt-2">
          <span className="text-2xl font-bold text-primary-600">
            ${product.price_per_unit.toFixed(2)}
          </span>
          <span className="text-gray-500 ml-1">/{product.unit}</span>
        </div>

        <p className="text-sm text-gray-500 mt-1">
          {product.quantity_available} {product.unit}s available
        </p>

        {product.min_order_quantity > 1 && (
          <p className="text-xs text-gray-400 mt-1">
            Min. order: {product.min_order_quantity} {product.unit}s
          </p>
        )}

        {/* Add to Cart (Grocer only) */}
        {isGrocer && product.quantity_available > 0 && (
          <div className="mt-4 flex items-center space-x-2">
            <input
              type="number"
              min={product.min_order_quantity || 1}
              max={product.quantity_available}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="input w-20 text-center"
            />
            <button
              onClick={handleAddToCart}
              disabled={adding}
              className="btn-primary flex-1"
            >
              {adding ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        )}

        {product.quantity_available === 0 && (
          <p className="mt-4 text-center text-red-500 font-medium">
            Out of Stock
          </p>
        )}
      </div>
    </div>
  )
}
```

---

### `frontend/src/components/OrderCard.jsx`

```jsx
import { useState } from 'react'
import api from '../api/client'
import toast from 'react-hot-toast'

const statusColors = {
  pending: 'badge-yellow',
  confirmed: 'badge-blue',
  fulfilled: 'badge-green',
  completed: 'badge-gray',
  cancelled: 'bg-red-100 text-red-800',
}

const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  fulfilled: 'Ready',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export default function OrderCard({ order, role, onUpdate }) {
  const [updating, setUpdating] = useState(false)

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true)
    try {
      await api.updateOrderStatus(order.id, newStatus)
      toast.success(`Order ${newStatus}`)
      onUpdate?.()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUpdating(false)
    }
  }

  const getActions = () => {
    if (role === 'farmer') {
      switch (order.status) {
        case 'pending':
          return [
            { label: 'Confirm', status: 'confirmed', variant: 'primary' },
            { label: 'Cancel', status: 'cancelled', variant: 'danger' },
          ]
        case 'confirmed':
          return [
            { label: 'Mark Ready', status: 'fulfilled', variant: 'primary' },
          ]
        default:
          return []
      }
    } else {
      switch (order.status) {
        case 'pending':
          return [
            { label: 'Cancel', status: 'cancelled', variant: 'danger' },
          ]
        case 'fulfilled':
          return [
            { label: 'Confirm Receipt', status: 'completed', variant: 'primary' },
          ]
        default:
          return []
      }
    }
  }

  const actions = getActions()

  return (
    <div className="card p-6">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="font-semibold text-lg">Order #{order.id}</h3>
          <p className="text-sm text-gray-500">
            {new Date(order.created_at).toLocaleDateString()}
          </p>
        </div>
        <span className={`badge ${statusColors[order.status]}`}>
          {statusLabels[order.status]}
        </span>
      </div>

      {/* Party Info */}
      <div className="mb-4 text-sm">
        {role === 'farmer' ? (
          <p><span className="text-gray-500">From:</span> {order.grocer?.business_name}</p>
        ) : (
          <p><span className="text-gray-500">From:</span> {order.farmer?.business_name}</p>
        )}
      </div>

      {/* Items */}
      <div className="border-t border-b py-4 mb-4">
        <h4 className="font-medium mb-2">Items</h4>
        <ul className="space-y-2">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between text-sm">
              <span>
                {item.product?.name || 'Product'} × {item.quantity}
              </span>
              <span className="font-medium">${item.total_price.toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Totals */}
      <div className="space-y-1 text-sm mb-4">
        <div className="flex justify-between">
          <span className="text-gray-500">Subtotal</span>
          <span>${order.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Platform Fee</span>
          <span>${order.platform_fee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-semibold text-base pt-2 border-t">
          <span>Total</span>
          <span>${order.total.toFixed(2)}</span>
        </div>
      </div>

      {/* Notes */}
      {order.notes && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm">
          <span className="font-medium">Notes:</span> {order.notes}
        </div>
      )}

      {/* Actions */}
      {actions.length > 0 && (
        <div className="flex space-x-2">
          {actions.map((action) => (
            <button
              key={action.status}
              onClick={() => handleStatusUpdate(action.status)}
              disabled={updating}
              className={`flex-1 btn ${
                action.variant === 'primary' ? 'btn-primary' :
                action.variant === 'danger' ? 'bg-red-600 text-white hover:bg-red-700' :
                'btn-secondary'
              }`}
            >
              {updating ? '...' : action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### `frontend/src/components/ProtectedRoute.jsx`

```jsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ role }) {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (role && user.role !== role) {
    // Redirect to appropriate dashboard
    if (user.role === 'farmer') {
      return <Navigate to="/farmer/dashboard" replace />
    } else {
      return <Navigate to="/grocer/browse" replace />
    }
  }

  return <Outlet />
}
```

---

### `frontend/src/pages/Home.jsx`

```jsx
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { isAuthenticated, isFarmer } = useAuth()

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Fresh from Farm to Store
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Connect directly with local farmers. Get the freshest produce at fair prices.
              No middlemen, no delays.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated ? (
                <>
                  <Link to="/register" className="btn bg-white text-primary-700 hover:bg-gray-100 text-lg px-8 py-3">
                    Get Started
                  </Link>
                  <Link to="/login" className="btn border-2 border-white text-white hover:bg-white/10 text-lg px-8 py-3">
                    Sign In
                  </Link>
                </>
              ) : isFarmer ? (
                <Link to="/farmer/dashboard" className="btn bg-white text-primary-700 hover:bg-gray-100 text-lg px-8 py-3">
                  Go to Dashboard
                </Link>
              ) : (
                <Link to="/grocer/browse" className="btn bg-white text-primary-700 hover:bg-gray-100 text-lg px-8 py-3">
                  Browse Farms
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon="🧑‍🌾"
              title="For Farmers"
              description="List your products, manage inventory, and receive orders directly from local businesses."
              features={['Product catalog', 'Inventory tracking', 'Order management']}
            />
            <FeatureCard
              icon="🏪"
              title="For Grocers"
              description="Browse local farms, order fresh produce, and track deliveries all in one place."
              features={['Browse local farms', 'Easy ordering', 'Order tracking']}
            />
            <FeatureCard
              icon="🤝"
              title="Direct Connection"
              description="No middlemen means better prices for farmers and fresher produce for grocers."
              features={['Fair pricing', 'Fresh produce', 'Local support']}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-accent-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-gray-600 mb-8">
            Join hundreds of farmers and grocers already using Farm to Grocer.
          </p>
          <Link to="/register" className="btn-primary text-lg px-8 py-3">
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({ icon, title, description, features }) {
  return (
    <div className="card p-6 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 mb-4">{description}</p>
      <ul className="text-sm text-gray-500 space-y-1">
        {features.map((feature, i) => (
          <li key={i}>✓ {feature}</li>
        ))}
      </ul>
    </div>
  )
}
```

---

### `frontend/src/pages/Login.jsx`

```jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await login(email, password)
      toast.success('Welcome back!')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-gray-600 mt-2">Sign in to your account</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
```

---

### `frontend/src/pages/Register.jsx`

```jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Register() {
  const { register } = useAuth()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    role: 'grocer',
    business_name: '',
    city: '',
    state: '',
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    setLoading(true)
    
    try {
      const { confirmPassword, ...userData } = formData
      await register(userData)
      toast.success('Account created successfully!')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Create Account</h1>
          <p className="text-gray-600 mt-2">Join Farm to Grocer today</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                I am a...
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'farmer' })}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${
                    formData.role === 'farmer'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-2xl block mb-1">🧑‍🌾</span>
                  <span className="font-medium">Farmer</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'grocer' })}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${
                    formData.role === 'grocer'
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="text-2xl block mb-1">🏪</span>
                  <span className="font-medium">Grocer</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Business Name
              </label>
              <input
                type="text"
                name="business_name"
                value={formData.business_name}
                onChange={handleChange}
                className="input"
                placeholder={formData.role === 'farmer' ? 'Your Farm Name' : 'Your Store Name'}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="input"
                minLength={8}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
```

---

### `frontend/src/pages/farmer/Dashboard.jsx`

```jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import { useAuth } from '../../context/AuthContext'

export default function FarmerDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    products: 0,
    pendingOrders: 0,
    totalRevenue: 0,
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const [products, orders] = await Promise.all([
        api.getMyProducts(),
        api.listOrders({ limit: 5 }),
      ])

      const pendingOrders = orders.filter(o => o.status === 'pending').length
      const totalRevenue = orders
        .filter(o => o.status === 'completed')
        .reduce((sum, o) => sum + o.subtotal, 0)

      setStats({
        products: products.length,
        pendingOrders,
        totalRevenue,
      })
      setRecentOrders(orders)
    } catch (error) {
      console.error('Failed to load dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Welcome, {user.business_name}!</h1>
        <p className="text-gray-600 mt-1">Here's what's happening with your farm today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Products Listed"
          value={stats.products}
          icon="📦"
          link="/farmer/products"
          linkText="Manage Products"
        />
        <StatCard
          title="Pending Orders"
          value={stats.pendingOrders}
          icon="📋"
          link="/farmer/orders"
          linkText="View Orders"
          highlight={stats.pendingOrders > 0}
        />
        <StatCard
          title="Total Revenue"
          value={`$${stats.totalRevenue.toFixed(2)}`}
          icon="💰"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link
          to="/farmer/products/new"
          className="card p-6 hover:shadow-md transition-shadow flex items-center space-x-4"
        >
          <span className="text-4xl">➕</span>
          <div>
            <h3 className="font-semibold text-lg">Add New Product</h3>
            <p className="text-gray-600 text-sm">List a new product for grocers to order</p>
          </div>
        </Link>
        <Link
          to="/farmer/orders"
          className="card p-6 hover:shadow-md transition-shadow flex items-center space-x-4"
        >
          <span className="text-4xl">📦</span>
          <div>
            <h3 className="font-semibold text-lg">Manage Orders</h3>
            <p className="text-gray-600 text-sm">View and fulfill incoming orders</p>
          </div>
        </Link>
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold">Recent Orders</h2>
        </div>
        {recentOrders.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No orders yet. Once grocers start ordering, they'll appear here.
          </div>
        ) : (
          <div className="divide-y">
            {recentOrders.map((order) => (
              <div key={order.id} className="p-4 flex justify-between items-center">
                <div>
                  <p className="font-medium">Order #{order.id}</p>
                  <p className="text-sm text-gray-500">{order.grocer?.business_name}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">${order.total.toFixed(2)}</p>
                  <span className={`badge ${
                    order.status === 'pending' ? 'badge-yellow' :
                    order.status === 'confirmed' ? 'badge-blue' :
                    order.status === 'fulfilled' ? 'badge-green' :
                    'badge-gray'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, link, linkText, highlight }) {
  const content = (
    <div className={`card p-6 ${highlight ? 'ring-2 ring-accent-500' : ''}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-3xl">{icon}</span>
        {highlight && <span className="badge-yellow">Action needed</span>}
      </div>
      <p className="text-gray-600 text-sm">{title}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
      {linkText && (
        <p className="text-primary-600 text-sm mt-2 hover:underline">{linkText} →</p>
      )}
    </div>
  )

  return link ? <Link to={link}>{content}</Link> : content
}
```

---

### `frontend/src/pages/farmer/Products.jsx`

```jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import toast from 'react-hot-toast'

export default function FarmerProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const data = await api.getMyProducts()
      setProducts(data)
    } catch (error) {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    
    try {
      await api.deleteProduct(id)
      toast.success('Product deleted')
      loadProducts()
    } catch (error) {
      toast.error(error.message)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Products</h1>
        <Link to="/farmer/products/new" className="btn-primary">
          + Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-6xl block mb-4">📦</span>
          <h2 className="text-xl font-semibold mb-2">No products yet</h2>
          <p className="text-gray-600 mb-6">Start by adding your first product</p>
          <Link to="/farmer/products/new" className="btn-primary">
            Add Your First Product
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="card">
              <div className="aspect-video bg-gray-100 relative">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">
                    🥬
                  </div>
                )}
                {!product.is_active && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-medium">Inactive</span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold">{product.name}</h3>
                  {product.is_organic && (
                    <span className="badge-green text-xs">Organic</span>
                  )}
                </div>
                <p className="text-gray-600 text-sm mb-2">{product.category}</p>
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-primary-600">
                    ${product.price_per_unit.toFixed(2)}/{product.unit}
                  </span>
                  <span className="text-sm text-gray-500">
                    {product.quantity_available} in stock
                  </span>
                </div>
                <div className="flex space-x-2">
                  <Link
                    to={`/farmer/products/${product.id}/edit`}
                    className="btn-secondary flex-1 text-center text-sm"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="btn bg-red-100 text-red-700 hover:bg-red-200 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### `frontend/src/pages/farmer/ProductForm.jsx`

```jsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/client'
import toast from 'react-hot-toast'

const CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Dairy',
  'Eggs',
  'Meat',
  'Poultry',
  'Grains',
  'Herbs',
  'Honey',
  'Other',
]

const UNITS = ['lb', 'kg', 'oz', 'bunch', 'each', 'dozen', 'pint', 'quart', 'gallon']

export default function FarmerProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Vegetables',
    unit: 'lb',
    price_per_unit: '',
    quantity_available: '',
    min_order_quantity: 1,
    is_organic: false,
    image_url: '',
  })
  const [loading, setLoading] = useState(false)
  const [loadingProduct, setLoadingProduct] = useState(isEdit)

  useEffect(() => {
    if (isEdit) {
      loadProduct()
    }
  }, [id])

  const loadProduct = async () => {
    try {
      const product = await api.getProduct(id)
      setFormData({
        name: product.name,
        description: product.description || '',
        category: product.category,
        unit: product.unit,
        price_per_unit: product.price_per_unit,
        quantity_available: product.quantity_available,
        min_order_quantity: product.min_order_quantity,
        is_organic: product.is_organic,
        image_url: product.image_url || '',
      })
    } catch (error) {
      toast.error('Failed to load product')
      navigate('/farmer/products')
    } finally {
      setLoadingProduct(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const data = {
        ...formData,
        price_per_unit: parseFloat(formData.price_per_unit),
        quantity_available: parseInt(formData.quantity_available),
        min_order_quantity: parseInt(formData.min_order_quantity),
      }

      if (isEdit) {
        await api.updateProduct(id, data)
        toast.success('Product updated!')
      } else {
        await api.createProduct(data)
        toast.success('Product created!')
      }
      navigate('/farmer/products')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  if (loadingProduct) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-8">
        {isEdit ? 'Edit Product' : 'Add New Product'}
      </h1>

      <form onSubmit={handleSubmit} className="card p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Product Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="input"
            placeholder="e.g., Organic Roma Tomatoes"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="input"
            rows={3}
            placeholder="Describe your product..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="input"
              required
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unit *
            </label>
            <select
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              className="input"
              required
            >
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price per {formData.unit} ($) *
            </label>
            <input
              type="number"
              name="price_per_unit"
              value={formData.price_per_unit}
              onChange={handleChange}
              className="input"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity Available *
            </label>
            <input
              type="number"
              name="quantity_available"
              value={formData.quantity_available}
              onChange={handleChange}
              className="input"
              min="0"
              placeholder="0"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Minimum Order Quantity
          </label>
          <input
            type="number"
            name="min_order_quantity"
            value={formData.min_order_quantity}
            onChange={handleChange}
            className="input"
            min="1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Image URL
          </label>
          <input
            type="url"
            name="image_url"
            value={formData.image_url}
            onChange={handleChange}
            className="input"
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            name="is_organic"
            id="is_organic"
            checked={formData.is_organic}
            onChange={handleChange}
            className="h-4 w-4 text-primary-600 rounded border-gray-300"
          />
          <label htmlFor="is_organic" className="ml-2 text-sm text-gray-700">
            This product is certified organic
          </label>
        </div>

        <div className="flex space-x-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('/farmer/products')}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1"
          >
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  )
}
```

---

### `frontend/src/pages/farmer/Orders.jsx`

```jsx
import { useState, useEffect } from 'react'
import api from '../../api/client'
import OrderCard from '../../components/OrderCard'
import toast from 'react-hot-toast'

const STATUS_FILTERS = [
  { value: '', label: 'All Orders' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'fulfilled', label: 'Ready' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function FarmerOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    loadOrders()
  }, [statusFilter])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const params = statusFilter ? { status: statusFilter } : {}
      const data = await api.listOrders(params)
      setOrders(data)
    } catch (error) {
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">Orders</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input w-full sm:w-48"
        >
          {STATUS_FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-6xl block mb-4">📋</span>
          <h2 className="text-xl font-semibold mb-2">No orders found</h2>
          <p className="text-gray-600">
            {statusFilter
              ? `No ${statusFilter} orders at the moment.`
              : 'Orders from grocers will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              role="farmer"
              onUpdate={loadOrders}
            />
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### `frontend/src/pages/grocer/Browse.jsx`

```jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import ProductCard from '../../components/ProductCard'

export default function GrocerBrowse() {
  const [products, setProducts] = useState([])
  const [farmers, setFarmers] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('products') // 'products' or 'farms'
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    is_organic: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    if (view === 'products') {
      loadProducts()
    }
  }, [filters])

  const loadData = async () => {
    try {
      const [productsData, farmersData, categoriesData] = await Promise.all([
        api.listProducts(),
        api.listFarmers(),
        api.getCategories(),
      ])
      setProducts(productsData)
      setFarmers(farmersData)
      setCategories(categoriesData)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadProducts = async () => {
    try {
      const params = {}
      if (filters.search) params.search = filters.search
      if (filters.category) params.category = filters.category
      if (filters.is_organic) params.is_organic = filters.is_organic === 'true'
      
      const data = await api.listProducts(params)
      setProducts(data)
    } catch (error) {
      console.error('Failed to load products:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Browse Local Produce</h1>
        <p className="text-gray-600 mt-1">Fresh from farms near you</p>
      </div>

      {/* View Toggle */}
      <div className="flex space-x-2 mb-6">
        <button
          onClick={() => setView('products')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            view === 'products'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Products
        </button>
        <button
          onClick={() => setView('farms')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            view === 'farms'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Farms
        </button>
      </div>

      {view === 'products' ? (
        <>
          {/* Filters */}
          <div className="card p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="input"
              />
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                className="input"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={filters.is_organic}
                onChange={(e) => setFilters({ ...filters, is_organic: e.target.value })}
                className="input"
              >
                <option value="">All Products</option>
                <option value="true">Organic Only</option>
                <option value="false">Non-Organic</option>
              </select>
              <button
                onClick={() => setFilters({ search: '', category: '', is_organic: '' })}
                className="btn-secondary"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Products Grid */}
          {products.length === 0 ? (
            <div className="card p-12 text-center">
              <span className="text-6xl block mb-4">🔍</span>
              <h2 className="text-xl font-semibold mb-2">No products found</h2>
              <p className="text-gray-600">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      ) : (
        /* Farms Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {farmers.map((farmer) => (
            <Link
              key={farmer.id}
              to={`/grocer/farm/${farmer.id}`}
              className="card hover:shadow-md transition-shadow"
            >
              <div className="aspect-video bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                {farmer.image_url ? (
                  <img
                    src={farmer.image_url}
                    alt={farmer.business_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-6xl">🌾</span>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg">{farmer.business_name}</h3>
                {farmer.city && farmer.state && (
                  <p className="text-gray-500 text-sm">
                    📍 {farmer.city}, {farmer.state}
                  </p>
                )}
                {farmer.description && (
                  <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                    {farmer.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### `frontend/src/pages/grocer/FarmDetail.jsx`

```jsx
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../api/client'
import ProductCard from '../../components/ProductCard'
import toast from 'react-hot-toast'

export default function GrocerFarmDetail() {
  const { id } = useParams()
  const [farmer, setFarmer] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    loadFarm()
  }, [id])

  const loadFarm = async () => {
    try {
      const [farmerData, productsData, favorites] = await Promise.all([
        api.getFarmer(id),
        api.listProducts({ farmer_id: id }),
        api.getFavorites(),
      ])
      setFarmer(farmerData)
      setProducts(productsData)
      setIsFavorite(favorites.some(f => f.farmer_id === parseInt(id)))
    } catch (error) {
      toast.error('Failed to load farm')
    } finally {
      setLoading(false)
    }
  }

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await api.removeFavorite(id)
        setIsFavorite(false)
        toast.success('Removed from favorites')
      } else {
        await api.addFavorite(parseInt(id))
        setIsFavorite(true)
        toast.success('Added to favorites')
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!farmer) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <h1 className="text-2xl font-bold">Farm not found</h1>
        <Link to="/grocer/browse" className="text-primary-600 hover:underline mt-4 inline-block">
          ← Back to Browse
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Link */}
      <Link to="/grocer/browse" className="text-primary-600 hover:underline mb-6 inline-block">
        ← Back to Browse
      </Link>

      {/* Farm Header */}
      <div className="card p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-48 h-48 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center flex-shrink-0">
            {farmer.image_url ? (
              <img
                src={farmer.image_url}
                alt={farmer.business_name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <span className="text-6xl">🌾</span>
            )}
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold">{farmer.business_name}</h1>
                {farmer.city && farmer.state && (
                  <p className="text-gray-500 mt-1">
                    📍 {farmer.city}, {farmer.state}
                  </p>
                )}
              </div>
              <button
                onClick={toggleFavorite}
                className={`text-2xl transition-transform hover:scale-110 ${
                  isFavorite ? 'text-red-500' : 'text-gray-300'
                }`}
              >
                {isFavorite ? '❤️' : '🤍'}
              </button>
            </div>
            {farmer.description && (
              <p className="text-gray-600 mt-4">{farmer.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Products */}
      <h2 className="text-2xl font-bold mb-6">Products ({products.length})</h2>
      
      {products.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-6xl block mb-4">📦</span>
          <h3 className="text-xl font-semibold mb-2">No products available</h3>
          <p className="text-gray-600">This farm hasn't listed any products yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} showFarmer={false} />
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### `frontend/src/pages/grocer/Cart.jsx`

```jsx
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

export default function GrocerCart() {
  const { cart, loading, updateQuantity, removeItem, getCartByFarmer } = useCart()
  const cartByFarmer = getCartByFarmer()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
        <div className="card p-12 text-center">
          <span className="text-6xl block mb-4">🛒</span>
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Browse products from local farms to get started</p>
          <Link to="/grocer/browse" className="btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      {/* Cart grouped by farmer */}
      <div className="space-y-6">
        {cartByFarmer.map((group) => (
          <div key={group.farmerId} className="card">
            <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
              <div>
                <h2 className="font-semibold">{group.farmerName}</h2>
                <p className="text-sm text-gray-500">
                  {group.items.length} item{group.items.length > 1 ? 's' : ''}
                </p>
              </div>
              <Link
                to={`/grocer/checkout/${group.farmerId}`}
                className="btn-primary"
              >
                Checkout (${group.subtotal.toFixed(2)})
              </Link>
            </div>
            <div className="divide-y">
              {group.items.map((item) => (
                <div key={item.id} className="p-4 flex items-center gap-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    {item.product.image_url ? (
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <span className="text-2xl">🥬</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{item.product.name}</h3>
                    <p className="text-sm text-gray-500">
                      ${item.product.price_per_unit.toFixed(2)}/{item.product.unit}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      ${(item.quantity * item.product.price_per_unit).toFixed(2)}
                    </p>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-500 text-sm hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Cart Summary */}
      <div className="card p-6 mt-6">
        <div className="flex justify-between items-center text-lg">
          <span className="font-medium">Cart Total</span>
          <span className="font-bold">${cart.subtotal.toFixed(2)}</span>
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Note: You'll need to checkout separately for each farm.
        </p>
      </div>
    </div>
  )
}
```

---

### `frontend/src/pages/grocer/Checkout.jsx`

```jsx
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import api from '../../api/client'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)

function CheckoutForm({ order, onSuccess }) {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)
  const [clientSecret, setClientSecret] = useState('')

  useEffect(() => {
    createPaymentIntent()
  }, [order])

  const createPaymentIntent = async () => {
    try {
      const { client_secret } = await api.createPaymentIntent(order.id)
      setClientSecret(client_secret)
    } catch (error) {
      toast.error('Failed to initialize payment')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements || !clientSecret) return

    setProcessing(true)

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: elements.getElement(CardElement),
      },
    })

    if (error) {
      toast.error(error.message)
      setProcessing(false)
    } else if (paymentIntent.status === 'succeeded') {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Card Details
        </label>
        <div className="p-4 border rounded-lg">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': { color: '#aab7c4' },
                },
              },
            }}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={!stripe || processing}
        className="btn-primary w-full py-3"
      >
        {processing ? 'Processing...' : `Pay $${order.total.toFixed(2)}`}
      </button>

      <p className="text-xs text-gray-500 text-center">
        🔒 Payments are secure and encrypted
      </p>
    </form>
  )
}

export default function GrocerCheckout() {
  const { farmerId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { cart, getCartByFarmer, loadCart } = useCart()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '')
  const [notes, setNotes] = useState('')

  const farmerCart = getCartByFarmer().find(g => g.farmerId === parseInt(farmerId))

  useEffect(() => {
    if (!farmerCart || farmerCart.items.length === 0) {
      navigate('/grocer/cart')
    } else {
      setLoading(false)
    }
  }, [farmerCart])

  const handleCreateOrder = async () => {
    setLoading(true)
    try {
      const orderData = {
        farmer_id: parseInt(farmerId),
        items: farmerCart.items.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
        delivery_address: deliveryAddress,
        notes: notes,
      }

      const newOrder = await api.createOrder(orderData)
      setOrder(newOrder)
    } catch (error) {
      toast.error(error.message)
      setLoading(false)
    }
  }

  const handlePaymentSuccess = async () => {
    await loadCart()
    navigate(`/grocer/order-success/${order.id}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!farmerCart) {
    return null
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Order Summary */}
        <div>
          <div className="card p-6">
            <h2 className="font-semibold text-lg mb-4">Order from {farmerCart.farmerName}</h2>
            
            <div className="divide-y">
              {farmerCart.items.map((item) => (
                <div key={item.id} className="py-3 flex justify-between">
                  <div>
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-sm text-gray-500">
                      {item.quantity} × ${item.product.price_per_unit.toFixed(2)}
                    </p>
                  </div>
                  <p className="font-medium">
                    ${(item.quantity * item.product.price_per_unit).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t mt-4 pt-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>${farmerCart.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Platform Fee (5%)</span>
                <span>${(farmerCart.subtotal * 0.05).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span>${(farmerCart.subtotal * 1.05).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment */}
        <div>
          {!order ? (
            <div className="card p-6 space-y-6">
              <h2 className="font-semibold text-lg">Delivery Details</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Address
                </label>
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="input"
                  rows={3}
                  placeholder="Enter delivery address..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input"
                  rows={2}
                  placeholder="Any special instructions..."
                />
              </div>

              <button
                onClick={handleCreateOrder}
                className="btn-primary w-full py-3"
              >
                Continue to Payment
              </button>
            </div>
          ) : (
            <div className="card p-6">
              <h2 className="font-semibold text-lg mb-4">Payment</h2>
              <Elements stripe={stripePromise}>
                <CheckoutForm order={order} onSuccess={handlePaymentSuccess} />
              </Elements>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
```

---

### `frontend/src/pages/grocer/OrderSuccess.jsx`

```jsx
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../api/client'

export default function GrocerOrderSuccess() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrder()
  }, [orderId])

  const loadOrder = async () => {
    try {
      const data = await api.getOrder(orderId)
      setOrder(data)
    } catch (error) {
      console.error('Failed to load order:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 text-center">
      <div className="card p-8">
        <span className="text-6xl block mb-4">✅</span>
        <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
        <p className="text-gray-600 mb-6">
          Your order #{orderId} has been submitted successfully.
        </p>

        {order && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold mb-2">Order Details</h3>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Farm:</span> {order.farmer?.business_name}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Total:</span> ${order.total.toFixed(2)}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">Status:</span>{' '}
              <span className="badge-yellow">{order.status}</span>
            </p>
          </div>
        )}

        <p className="text-sm text-gray-500 mb-6">
          The farmer will confirm your order shortly. You'll receive an email notification when they do.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/grocer/orders" className="btn-primary">
            View My Orders
          </Link>
          <Link to="/grocer/browse" className="btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
```

---

### `frontend/src/pages/grocer/Orders.jsx`

```jsx
import { useState, useEffect } from 'react'
import api from '../../api/client'
import OrderCard from '../../components/OrderCard'
import toast from 'react-hot-toast'

const STATUS_FILTERS = [
  { value: '', label: 'All Orders' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'fulfilled', label: 'Ready for Pickup' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function GrocerOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    loadOrders()
  }, [statusFilter])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const params = statusFilter ? { status: statusFilter } : {}
      const data = await api.listOrders(params)
      setOrders(data)
    } catch (error) {
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold">My Orders</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input w-full sm:w-48"
        >
          {STATUS_FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="card p-12 text-center">
          <span className="text-6xl block mb-4">📦</span>
          <h2 className="text-xl font-semibold mb-2">No orders found</h2>
          <p className="text-gray-600">
            {statusFilter
              ? `No ${statusFilter} orders at the moment.`
              : 'Your orders will appear here after you place them.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              role="grocer"
              onUpdate={loadOrders}
            />
          ))}
        </div>
      )}
    </div>
  )
}
```

---

### `deploy/railway.json`

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "DOCKERFILE",
    "dockerfilePath": "backend/Dockerfile"
  },
  "deploy": {
    "startCommand": "uvicorn app.main:app --host 0.0.0.0 --port $PORT",
    "healthcheckPath": "/health",
    "healthcheckTimeout": 30,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 3
  }
}
```

---

### `deploy/render.yaml`

```yaml
services:
  - type: web
    name: farm-to-grocer-api
    env: python
    buildCommand: cd backend && pip install -r requirements.txt
    startCommand: cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT
    healthCheckPath: /health
    envVars:
      - key: APP_ENV
        value: production
      - key: DATABASE_URL
        sync: false
      - key: JWT_SECRET_KEY
        generateValue: true
      - key: APP_SECRET_KEY
        generateValue: true
      - key: STRIPE_SECRET_KEY
        sync: false
      - key: STRIPE_WEBHOOK_SECRET
        sync: false
      - key: RESEND_API_KEY
        sync: false

  - type: web
    name: farm-to-grocer-frontend
    env: static
    buildCommand: cd frontend && npm install && npm run build
    staticPublishPath: frontend/dist
    headers:
      - path: /*
        name: Cache-Control
        value: public, max-age=0, must-revalidate
    routes:
      - type: rewrite
        source: /*
        destination: /index.html
```

---

### `deploy/fly.toml`

```toml
app = "farm-to-grocer"
primary_region = "iad"

[build]
  dockerfile = "backend/Dockerfile"

[env]
  APP_ENV = "production"
  PORT = "8000"

[http_service]
  internal_port = 8000
  force_https = true
  auto_stop_machines = true
  auto_start_machines = true
  min_machines_running = 0

[[http_service.checks]]
  grace_period = "10s"
  interval = "30s"
  method = "GET"
  timeout = "5s"
  path = "/health"
```

---

## Testing Instructions

**AGENT INSTRUCTION:** Run these commands to verify the build. Fix any failures before completing.

### Backend Tests

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
pytest tests/ -v --tb=short
```

### Frontend Build Test

```bash
cd frontend
npm install
npm run build
```

### Integration Test

```bash
# Start services
docker-compose up -d

# Wait for startup
sleep 10

# Test health endpoint
curl http://localhost:8000/health

# Test frontend
curl http://localhost:5173
```

### Expected Test Results

- All pytest tests pass (6+ tests)
- Frontend builds without errors
- Health endpoint returns `{"status": "healthy", ...}`
- Frontend loads successfully

---

## Environment Variables

### Production Setup Guide

1. **APP_SECRET_KEY & JWT_SECRET_KEY**
  ```bash
   openssl rand -hex 32
  ```
2. **Stripe Keys**
  - Go to [https://dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys)
  - Copy `pk_test_...` and `sk_test_...`
  - For production, use live keys
3. **Stripe Webhook**
  - Go to [https://dashboard.stripe.com/webhooks](https://dashboard.stripe.com/webhooks)
  - Add endpoint: `https://your-domain.com/payments/webhook`
  - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
  - Copy webhook signing secret
4. **Resend API Key**
  - Go to [https://resend.com/api-keys](https://resend.com/api-keys)
  - Create new API key
  - Verify your sending domain

---

## Monetization Setup

### Pricing Model

**Platform Fee:** 5% on each transaction


| Party    | Receives              |
| -------- | --------------------- |
| Farmer   | 95% of order subtotal |
| Platform | 5% platform fee       |


### Stripe Configuration

1. Create Stripe account at [https://stripe.com](https://stripe.com)
2. Enable test mode for development
3. Configure webhook endpoint
4. For production: Complete business verification

### Revenue Tracking

Orders table tracks:

- `subtotal` - Amount to farmer
- `platform_fee` - Platform revenue (5%)
- `total` - Total charged to grocer

---

## Launch Checklist

### Pre-Launch (Week -1)

- Stripe account verified
- Test payments working
- Webhook endpoints configured
- Resend email verified
- Environment variables set
- Database backed up
- SSL certificate active

### Launch Day

- Switch Stripe to live mode
- Update webhook URLs to production
- Test one real transaction
- Monitor error logs
- Announce launch

### Post-Launch (Week +1)

- Review order flow analytics
- Collect farmer/grocer feedback
- Monitor payment success rate
- Check email deliverability

---

## Troubleshooting

### Common Issues

**"CORS error" in browser**

- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check that CORS middleware is configured correctly

**"Invalid token" errors**

- Verify `JWT_SECRET_KEY` is the same across restarts
- Check token expiration settings

**Stripe payments failing**

- Verify API keys are correct (test vs live)
- Check webhook signature verification
- Ensure webhook endpoint is accessible

**Emails not sending**

- Verify Resend API key
- Check that sending domain is verified
- Review Resend dashboard for errors

**Database errors**

- Ensure `DATABASE_URL` is correct
- Check file permissions for SQLite
- Run database initialization on first start

### Debug Mode

Enable debug logging:

```bash
export APP_ENV=development
uvicorn app.main:app --reload --log-level debug
```

---

## Subdirectory Instructions

Place additional AGENTS.md files in subdirectories for package-specific instructions:

- `backend/AGENTS.md` — Backend-specific conventions
- `frontend/AGENTS.md` — Frontend-specific conventions

The nearest AGENTS.md to the edited file takes precedence.

---

**Generated by MVPBot on BoodleBox**
*Agentic AI Foundation Standard v1.0*