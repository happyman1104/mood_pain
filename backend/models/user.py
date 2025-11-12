from sqlalchemy import Column, Integer, String, DateTime, Boolean, Enum
from sqlalchemy.sql import func
from database import Base
from models.roles import UserRole
import enum

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255))
    role = Column(Enum(UserRole), default="patient", nullable=False)
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    def __repr__(self):
        return f"<User(id={self.id}, username='{self.username}', role='{self.role}')>"

    def has_permission(self, permission) -> bool:
        """Check if user has specific permission"""
        from models.roles import has_permission
        return has_permission(self.role, permission)

    def has_any_permission(self, permissions) -> bool:
        """Check if user has any of the required permissions"""
        from models.roles import has_any_permission
        return has_any_permission(self.role, permissions)

    def has_all_permissions(self, permissions) -> bool:
        """Check if user has all required permissions"""
        from models.roles import has_all_permissions
        return has_all_permissions(self.role, permissions)

    @property
    def is_admin(self) -> bool:
        """Check if user is admin"""
        return self.role == UserRole.ADMIN

    @property
    def is_doctor(self) -> bool:
        """Check if user is doctor"""
        return self.role == UserRole.DOCTOR

    @property
    def is_nurse(self) -> bool:
        """Check if user is nurse"""
        return self.role == UserRole.NURSE

    @property
    def is_patient(self) -> bool:
        """Check if user is patient"""
        return self.role == UserRole.PATIENT

    @property
    def is_medical_staff(self) -> bool:
        """Check if user is medical staff (doctor or nurse)"""
        return self.role in [UserRole.DOCTOR, UserRole.NURSE]

    @property
    def can_manage_patients(self) -> bool:
        """Check if user can manage patients"""
        return self.role in [UserRole.ADMIN, UserRole.DOCTOR]

    @property
    def can_view_all_entries(self) -> bool:
        """Check if user can view all entries"""
        return self.role in [UserRole.ADMIN, UserRole.DOCTOR, UserRole.NURSE]

    @property
    def can_manage_users(self) -> bool:
        """Check if user can manage users"""
        return self.role == UserRole.ADMIN
