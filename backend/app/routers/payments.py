"""Stripe payment integration endpoints."""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session
import stripe
from app.database import get_db
from app.models import Order, OrderStatus
from app.schemas import PaymentIntentResponse
from app.dependencies import get_current_grocer
from app.config import settings

# Initialize Stripe
stripe.api_key = settings.stripe_secret_key

router = APIRouter(prefix="/payments", tags=["Payments"])


@router.post("/create-intent", response_model=PaymentIntentResponse)
async def create_payment_intent(
    order_id: int,
    current_user = Depends(get_current_grocer),
    db: Session = Depends(get_db)
):
    """Create a Stripe PaymentIntent for an order."""
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.grocer_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    if order.status != OrderStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot pay for order in {order.status} status"
        )
    
    try:
        # Stripe expects amount in cents
        amount_cents = int(order.total * 100)
        
        intent = stripe.PaymentIntent.create(
            amount=amount_cents,
            currency="usd",
            metadata={
                "order_id": order.id,
                "grocer_id": current_user.id,
                "farmer_id": order.farmer_id
            },
            automatic_payment_methods={"enabled": True},
        )
        
        # Save intent ID to order
        order.stripe_payment_intent_id = intent.id
        db.commit()
        
        return PaymentIntentResponse(
            client_secret=intent.client_secret,
            payment_intent_id=intent.id
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    """Stripe webhook handler for payment events."""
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
    
    # Handle the event
    if event.type == "payment_intent.succeeded":
        payment_intent = event.data.object
        order_id = payment_intent.metadata.get("order_id")
        
        if order_id:
            order = db.query(Order).filter(Order.id == order_id).first()
            if order:
                # In a real app, you might move status to confirmed immediately
                # But here we let the farmer confirm it
                # For now, let's just mark it as paid in metadata or similar
                # Or just log it
                print(f"Payment succeeded for Order #{order_id}")
                
    elif event.type == "payment_intent.payment_failed":
        payment_intent = event.data.object
        print(f"Payment failed for Order: {payment_intent.metadata.get('order_id')}")
        
    return {"status": "success"}
