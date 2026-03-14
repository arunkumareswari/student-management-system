from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_current_admin
from app.schemas.auth import LoginRequest, LoginResponse
from app.schemas.admin import AdminResponse
from app.models.admin import Admin
from app.utils.security import verify_password, create_access_token
from app.config import settings

router = APIRouter(tags=["Authentication"])

@router.post("/login", response_model=LoginResponse)
async def login(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    """
    Admin login endpoint
    
    - Validates username and password
    - Returns JWT access token
    - Updates last login timestamp
    """
    # Find admin by username
    admin = db.query(Admin).filter(Admin.username == login_data.username).first()
    
    # Check if admin exists and password is correct
    if not admin or not verify_password(login_data.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check if admin is active
    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account is inactive"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": admin.username},
        expires_delta=access_token_expires
    )
    
    # Update last login
    admin.last_login = datetime.utcnow()
    db.commit()
    
    # Return token and admin info
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "admin": {
            "id": admin.id,
            "username": admin.username,
            "email": admin.email,
            "full_name": admin.full_name,
            "role": admin.role
        }
    }

@router.post("/logout")
async def logout(current_admin: Admin = Depends(get_current_admin)):
    """
    Admin logout endpoint
    
    Note: Since JWT is stateless, this is mainly for client-side
    Client should delete the token from storage
    """
    return {
        "message": "Logged out successfully",
        "detail": "Please delete the token from client storage"
    }

@router.get("/me", response_model=AdminResponse)
async def get_current_user(current_admin: Admin = Depends(get_current_admin)):
    """
    Get current admin details
    
    - Returns current authenticated admin information
    - Useful for frontend to verify token validity
    """
    return current_admin

@router.post("/refresh")
async def refresh_token(current_admin: Admin = Depends(get_current_admin)):
    """
    Refresh access token
    
    - Generates new token for current admin
    - Useful before token expires
    """
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": current_admin.username},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer"
    }
