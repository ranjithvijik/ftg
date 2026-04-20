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
