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
