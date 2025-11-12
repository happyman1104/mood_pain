from enum import Enum
from typing import List, Set

class UserRole(str, Enum):
    """User roles for RBAC system"""
    ADMIN = "admin"
    DOCTOR = "doctor"
    NURSE = "nurse"
    PATIENT = "patient"

class Permission(str, Enum):
    """Permissions for RBAC system"""

    # Patient Management
    PATIENT_CREATE = "patient:create"
    PATIENT_READ = "patient:read"
    PATIENT_UPDATE = "patient:update"
    PATIENT_DELETE = "patient:delete"

    # Entry Management
    ENTRY_CREATE = "entry:create"
    ENTRY_READ = "entry:read"
    ENTRY_UPDATE = "entry:update"
    ENTRY_DELETE = "entry:delete"
    ENTRY_READ_OWN = "entry:read_own"

    # User Management
    USER_CREATE = "user:create"
    USER_READ = "user:read"
    USER_UPDATE = "user:update"
    USER_DELETE = "user:delete"

    # System Management
    SYSTEM_CONFIG = "system:config"
    SYSTEM_REPORTS = "system:reports"

    # QR Code Management
    QR_GENERATE = "qr:generate"
    QR_MANAGE = "qr:manage"

# Role-based permissions mapping
ROLE_PERMISSIONS = {
    UserRole.ADMIN: {
        # Admin has all permissions
        Permission.PATIENT_CREATE,
        Permission.PATIENT_READ,
        Permission.PATIENT_UPDATE,
        Permission.PATIENT_DELETE,
        Permission.ENTRY_CREATE,
        Permission.ENTRY_READ,
        Permission.ENTRY_UPDATE,
        Permission.ENTRY_DELETE,
        Permission.ENTRY_READ_OWN,
        Permission.USER_CREATE,
        Permission.USER_READ,
        Permission.USER_UPDATE,
        Permission.USER_DELETE,
        Permission.SYSTEM_CONFIG,
        Permission.SYSTEM_REPORTS,
        Permission.QR_GENERATE,
        Permission.QR_MANAGE,
    },

    UserRole.DOCTOR: {
        # Doctor can manage patients and entries
        Permission.PATIENT_CREATE,
        Permission.PATIENT_READ,
        Permission.PATIENT_UPDATE,
        Permission.ENTRY_CREATE,
        Permission.ENTRY_READ,
        Permission.ENTRY_UPDATE,
        Permission.ENTRY_DELETE,
        Permission.QR_GENERATE,
        Permission.SYSTEM_REPORTS,
    },

    UserRole.NURSE: {
        # Nurse can read patients and create entries
        Permission.PATIENT_READ,
        Permission.ENTRY_CREATE,
        Permission.ENTRY_READ,
        Permission.ENTRY_UPDATE,
        Permission.QR_GENERATE,
    },

    UserRole.PATIENT: {
        # Patient can only manage their own entries
        Permission.ENTRY_CREATE,
        Permission.ENTRY_READ_OWN,
    }
}

def get_role_permissions(role: UserRole) -> Set[Permission]:
    """Get permissions for a specific role"""
    return ROLE_PERMISSIONS.get(role, set())

def has_permission(user_role: UserRole, required_permission: Permission) -> bool:
    """Check if user role has specific permission"""
    role_permissions = get_role_permissions(user_role)
    return required_permission in role_permissions

def has_any_permission(user_role: UserRole, required_permissions: List[Permission]) -> bool:
    """Check if user role has any of the required permissions"""
    role_permissions = get_role_permissions(user_role)
    return any(perm in role_permissions for perm in required_permissions)

def has_all_permissions(user_role: UserRole, required_permissions: List[Permission]) -> bool:
    """Check if user role has all required permissions"""
    role_permissions = get_role_permissions(user_role)
    return all(perm in role_permissions for perm in required_permissions)