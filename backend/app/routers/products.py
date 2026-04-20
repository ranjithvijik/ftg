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
