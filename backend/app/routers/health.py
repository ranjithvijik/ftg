"""Health check endpoint."""
from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.schemas import HealthResponse
from app import __version__

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", response_model=HealthResponse)
async def health_check(db: Session = Depends(get_db)):
    """Check application and database health."""
    db_status = "healthy"
    try:
        # Execute a simple query to check database connection
        db.execute(text("SELECT 1"))
    except Exception as e:
        print(f"Database health check failed: {e}")
        db_status = "unhealthy"
    
    return HealthResponse(
        status="healthy",
        version=__version__,
        database=db_status,
        timestamp=datetime.utcnow()
    )
