from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text
from sqlalchemy.sql import func
from database import Base

class UniversalQR(Base):
    """
    Universal QR Code model for patient access
    One QR code works for all patients
    """
    __tablename__ = "universal_qr"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    qr_token = Column(String(255), unique=True, nullable=False, index=True)
    qr_url = Column(String(500), nullable=False)
    title = Column(String(200), default="Mood & Pain Tracker")
    description = Column(Text, default="Scan this code to access the mood and pain tracker")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=True)  # Optional expiry
    created_by = Column(Integer, nullable=True)  # User ID who created it

    def __repr__(self):
        return f"<UniversalQR(id={self.id}, token='{self.qr_token[:10]}...', active={self.is_active})>"

    @property
    def is_expired(self) -> bool:
        """Check if QR code has expired"""
        if not self.expires_at:
            return False
        from datetime import datetime
        return datetime.utcnow() > self.expires_at

    @property
    def is_valid(self) -> bool:
        """Check if QR code is valid (active and not expired)"""
        return self.is_active and not self.is_expired
