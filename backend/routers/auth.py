from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.orm import Session
from datetime import timedelta
import qrcode
import io
import base64
from database import get_db
from models.patient import Patient
from models.user import User
from models.roles import UserRole
from schemas.user import Token, UserLogin, UserRegister, RefreshToken, UserCreate
from services.user_service import UserService
from services.qr_service import qr_service
from utils.jwt import create_access_token, create_refresh_token, ACCESS_TOKEN_EXPIRE_MINUTES
from dependencies.auth import get_current_user

router = APIRouter()

# Patient QR authentication is handled by patient_routes.py (public endpoint)
# This router is for admin/staff authentication only

@router.get("/universal-qr")
async def get_universal_qr_info(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get universal QR code information (for staff/admin)."""
    if not current_user.has_permission("qr:generate"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission to generate QR codes required"
        )

    # Ensure default universal QR exists
    qr_service.create_default_universal_qr(db)

    return qr_service.get_universal_qr_data()


@router.post("/universal-qr")
async def create_universal_qr(
    title: str = None,
    description: str = None,
    expires_at: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new universal QR code (admin only)."""
    from datetime import datetime

    if not current_user.has_permission("qr:manage"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission to manage QR codes required"
        )

    expiry = None
    if expires_at:
        try:
            expiry = datetime.fromisoformat(expires_at)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid expiry date format. Use ISO format."
            )

    universal_qr = qr_service.create_universal_qr(
        db=db,
        title=title,
        description=description,
        created_by=current_user.id,
        expires_at=expiry
    )

    if not universal_qr:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create universal QR code"
        )

    return universal_qr

@router.get("/universal-qr/list")
async def list_universal_qr_codes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all active universal QR codes (admin only)."""
    if not current_user.has_permission("qr:manage"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission to manage QR codes required"
        )

    return qr_service.get_all_universal_qr_codes(db)

@router.delete("/universal-qr/{qr_id}")
async def deactivate_universal_qr(
    qr_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Deactivate a universal QR code (admin only)."""
    if not current_user.has_permission("qr:manage"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission to manage QR codes required"
        )

    success = qr_service.deactivate_universal_qr(db, qr_id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Universal QR code not found"
        )

    return {"message": "Universal QR code deactivated successfully"}

# Admin/Staff authentication endpoints
@router.post("/register", response_model=dict)
async def register(user: UserRegister, db: Session = Depends(get_db)):
    """Register a new user (admin/staff)."""
    user_service = UserService(db)

    try:
        db_user = user_service.create_user(user)
        return {
            "message": "User created successfully",
            "user": {
                "id": db_user.id,
                "username": db_user.username,
                "email": db_user.email,
                "full_name": db_user.full_name,
                "is_active": db_user.is_active
            }
        }
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user"
        )

@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin, db: Session = Depends(get_db)):
    """Login user and return JWT tokens."""
    user_service = UserService(db)
    user = user_service.authenticate_user(user_credentials.username, user_credentials.password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    refresh_token = create_refresh_token(data={"sub": user.username})

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60  # Convert to seconds
    }

@router.post("/refresh", response_model=Token)
async def refresh_token(refresh_data: RefreshToken, db: Session = Depends(get_db)):
    """Refresh access token using refresh token."""
    from utils.jwt import get_token_payload

    try:
        payload = get_token_payload(refresh_data.refresh_token, "refresh")
        username = payload.get("sub")

        user_service = UserService(db)
        user = user_service.get_user_by_username(username)

        if not user or not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found or inactive"
            )

        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.username}, expires_delta=access_token_expires
        )
        new_refresh_token = create_refresh_token(data={"sub": user.username})

        return {
            "access_token": access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer",
            "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60
        }
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )

@router.get("/me")
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current authenticated user information."""
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "is_active": current_user.is_active,
        "is_superuser": current_user.is_superuser,
        "created_at": current_user.created_at
    }

@router.post("/logout")
async def logout():
    """Logout user (client-side token removal)."""
    return {"message": "Successfully logged out"}