from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from typing import List, Union
from database import get_db
from models.user import User
from models.roles import Permission, UserRole
from utils.jwt import get_token_payload

security = HTTPBearer()

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    """Get the current authenticated user."""
    token = credentials.credentials
    payload = get_token_payload(token, "access")
    username: str = payload.get("sub")

    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )

    return user

def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """Get the current active user."""
    if not current_user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

def get_current_superuser(current_user: User = Depends(get_current_user)) -> User:
    """Get the current superuser."""
    if not current_user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    return current_user

# RBAC Permission Dependencies
def require_permission(permission: Permission):
    """Create a dependency that requires a specific permission."""
    def permission_dependency(current_user: User = Depends(get_current_user)) -> User:
        if not current_user.has_permission(permission):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Permission '{permission}' required"
            )
        return current_user
    return permission_dependency

def require_any_permission(permissions: List[Permission]):
    """Create a dependency that requires any of the specified permissions."""
    def permission_dependency(current_user: User = Depends(get_current_user)) -> User:
        if not current_user.has_any_permission(permissions):
            permission_names = ", ".join([p.value for p in permissions])
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"One of these permissions required: {permission_names}"
            )
        return current_user
    return permission_dependency

def require_all_permissions(permissions: List[Permission]):
    """Create a dependency that requires all of the specified permissions."""
    def permission_dependency(current_user: User = Depends(get_current_user)) -> User:
        if not current_user.has_all_permissions(permissions):
            permission_names = ", ".join([p.value for p in permissions])
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"All of these permissions required: {permission_names}"
            )
        return current_user
    return permission_dependency

# Role-based dependencies
def require_role(role: UserRole):
    """Create a dependency that requires a specific role."""
    def role_dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role != role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{role.value}' required"
            )
        return current_user
    return role_dependency

def require_any_role(roles: List[UserRole]):
    """Create a dependency that requires any of the specified roles."""
    def role_dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in roles:
            role_names = ", ".join([r.value for r in roles])
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"One of these roles required: {role_names}"
            )
        return current_user
    return role_dependency

# Common role dependencies
def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Require admin role."""
    if not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin role required"
        )
    return current_user

def require_medical_staff(current_user: User = Depends(get_current_user)) -> User:
    """Require medical staff role (doctor or nurse)."""
    if not current_user.is_medical_staff:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Medical staff role required"
        )
    return current_user

def require_doctor_or_admin(current_user: User = Depends(get_current_user)) -> User:
    """Require doctor or admin role."""
    if not (current_user.is_doctor or current_user.is_admin):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Doctor or admin role required"
        )
    return current_user

# Optional authentication (doesn't raise error if no token)
def get_current_user_optional(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User | None:
    """Get the current authenticated user, but don't raise error if not authenticated."""
    try:
        return get_current_user(credentials, db)
    except HTTPException:
        return None