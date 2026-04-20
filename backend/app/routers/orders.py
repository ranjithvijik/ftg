"""Order management endpoints."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import (
    User, Product, Order, OrderItem, OrderStatus, UserRole, CartItem
)
from app.schemas import OrderCreate, OrderResponse, OrderUpdate
from app.dependencies import get_current_user, get_current_grocer, get_current_farmer
from app.config import settings
from app.email_service import (
    send_order_confirmation_to_grocer,
    send_new_order_to_farmer,
    send_order_status_update
)

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("", response_model=List[OrderResponse])
async def list_orders(
    status: Optional[OrderStatus] = Query(None),
    role: Optional[UserRole] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List orders for current user (as grocer or farmer)."""
    query = db.query(Order).options(
        joinedload(Order.items).joinedload(OrderItem.product),
        joinedload(Order.farmer),
        joinedload(Order.grocer)
    )
    
    # Filter by user role
    if current_user.role == UserRole.GROCER:
        query = query.filter(Order.grocer_id == current_user.id)
    else:
        query = query.filter(Order.farmer_id == current_user.id)
    
    # Filter by status
    if status:
        query = query.filter(Order.status == status)
        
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
        joinedload(Order.farmer),
        joinedload(Order.grocer)
    ).filter(Order.id == order_id).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Check permissions
    if order.grocer_id != current_user.id and order.farmer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this order"
        )
    
    return order


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    order_data: OrderCreate,
    current_user: User = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Create a new order (grocer only)."""
    # 1. Validate farmer exists
    farmer = db.query(User).filter(
        User.id == order_data.farmer_id,
        User.role == UserRole.FARMER
    ).first()
    
    if not farmer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farmer not found"
        )
    
    # 2. Calculate totals and create order
    subtotal = 0.0
    order_items = []
    
    for item in order_data.items:
        product = db.query(Product).filter(
            Product.id == item.product_id,
            Product.farmer_id == order_data.farmer_id,
            Product.is_active == True
        ).first()
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product {item.product_id} not found or doesn't belong to this farm"
            )
        
        if product.quantity_available < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product {product.name} has insufficient stock"
            )
            
        item_total = product.price_per_unit * item.quantity
        subtotal += item_total
        
        order_items.append(OrderItem(
            product_id=product.id,
            quantity=item.quantity,
            unit_price=product.price_per_unit,
            total_price=item_total
        ))
    
    platform_fee = subtotal * (settings.platform_fee_percent / 100)
    total = subtotal + platform_fee
    
    # 3. Save order
    order = Order(
        grocer_id=current_user.id,
        farmer_id=order_data.farmer_id,
        status=OrderStatus.PENDING,
        subtotal=subtotal,
        platform_fee=platform_fee,
        total=total,
        delivery_address=order_data.delivery_address or current_user.address,
        requested_delivery_date=order_data.requested_delivery_date,
        notes=order_data.notes
    )
    
    db.add(order)
    db.commit()
    db.refresh(order)
    
    # Add items to order
    for item in order_items:
        item.order_id = order.id
        db.add(item)
    
    db.commit()
    db.refresh(order)
    
    # 4. Clear these items from grocer's cart
    product_ids = [item.product_id for item in order_data.items]
    db.query(CartItem).filter(
        CartItem.grocer_id == current_user.id,
        CartItem.product_id.in_(product_ids)
    ).delete(synchronize_session=False)
    db.commit()
    
    # 5. Send notifications
    send_order_confirmation_to_grocer(
        current_user.email,
        current_user.business_name,
        order.id,
        farmer.business_name,
        order.total
    )
    
    send_new_order_to_farmer(
        farmer.email,
        farmer.business_name,
        order.id,
        current_user.business_name,
        order.total
    )
    
    return order


@router.put("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    status_update: OrderUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update order status (Farmer or Grocer depending on status)."""
    order = db.query(Order).options(
        joinedload(Order.farmer),
        joinedload(Order.grocer),
        joinedload(Order.items).joinedload(OrderItem.product)
    ).filter(Order.id == order_id).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    old_status = order.status
    new_status = status_update.status
    
    # Validation based on role and current status
    if current_user.role == UserRole.FARMER:
        if order.farmer_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your order")
        
        # Farmer can confirm, fulfill, or cancel
        if new_status == OrderStatus.CONFIRMED and old_status == OrderStatus.PENDING:
            pass
        elif new_status == OrderStatus.FULFILLED and old_status == OrderStatus.CONFIRMED:
            pass
        elif new_status == OrderStatus.CANCELLED and old_status in [OrderStatus.PENDING, OrderStatus.CONFIRMED]:
            pass
        else:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status transition for farmer")
            
    elif current_user.role == UserRole.GROCER:
        if order.grocer_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your order")
            
        # Grocer can complete or cancel (if pending)
        if new_status == OrderStatus.COMPLETED and old_status == OrderStatus.FULFILLED:
            pass
        elif new_status == OrderStatus.CANCELLED and old_status == OrderStatus.PENDING:
            pass
        else:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid status transition for grocer")
    
    # Apply status change
    order.status = new_status
    
    # Logic for when order is confirmed (deduct inventory)
    if new_status == OrderStatus.CONFIRMED and old_status == OrderStatus.PENDING:
        for item in order.items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                if product.quantity_available < item.quantity:
                    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Insufficient stock for {product.name}")
                product.quantity_available -= item.quantity
    
    # Logic for when order is cancelled (restore inventory if it was confirmed)
    if new_status == OrderStatus.CANCELLED and old_status in [OrderStatus.CONFIRMED, OrderStatus.FULFILLED]:
        for item in order.items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product:
                product.quantity_available += item.quantity
    
    db.commit()
    db.refresh(order)
    
    # Send status update email
    recipient_email = order.grocer.email if current_user.role == UserRole.FARMER else order.farmer.email
    recipient_name = order.grocer.business_name if current_user.role == UserRole.FARMER else order.farmer.business_name
    
    send_order_status_update(
        recipient_email,
        recipient_name,
        order.id,
        new_status.value
    )
    
    return order
