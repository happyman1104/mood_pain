import secrets
import string
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from models.patient import Patient
from models.universal_qr import UniversalQR


class QRService:
    """Service untuk mengelola QR token pasien dan universal QR"""

    def __init__(self):
        self.token_length = 32
        self.expiry_hours = 24  # QR token berlaku 24 jam
        self.universal_token = "UNIVERSAL_PATIENT_ACCESS_2024"  # Fixed universal token

    def generate_unique_token(self, db: Session) -> str:
        """Generate token unik untuk QR code"""
        while True:
            # Generate random token
            token = self._generate_random_string()

            # Check if token already exists
            existing_patient = db.query(Patient).filter(Patient.qr_token == token).first()
            existing_universal = db.query(UniversalQR).filter(UniversalQR.qr_token == token).first()
            if not existing_patient and not existing_universal:
                return token

    def _generate_random_string(self) -> str:
        """Generate random string untuk token"""
        alphabet = string.ascii_letters + string.digits
        return ''.join(secrets.choice(alphabet) for _ in range(self.token_length))

    def validate_token(self, db: Session, token: str) -> Optional[Patient]:
        """Validasi token dan return patient jika valid (legacy - untuk individual QR)"""
        if not token or len(token) != self.token_length:
            return None

        patient = db.query(Patient).filter(Patient.qr_token == token).first()
        return patient

    def validate_universal_token(self, db: Session, token: str) -> bool:
        """Validasi universal QR token"""
        if token == self.universal_token:
            # Check if universal QR is active in database
            universal_qr = db.query(UniversalQR).filter(
                UniversalQR.qr_token == token,
                UniversalQR.is_active == True
            ).first()

            if universal_qr:
                return not universal_qr.is_expired
            else:
                # Create default universal QR if not exists
                return self.create_default_universal_qr(db)

        return False

    def regenerate_token(self, db: Session, patient_id: int) -> Optional[str]:
        """Regenerate token untuk pasien tertentu"""
        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            return None

        # Generate new token
        new_token = self.generate_unique_token(db)
        patient.qr_token = new_token
        db.commit()
        db.refresh(patient)

        return new_token

    def get_qr_data(self, token: str, base_url: str = "http://localhost:3000") -> Dict[str, Any]:
        """Generate data untuk QR code"""
        return {
            "token": token,
            "url": f"{base_url}/patient/{token}",
            "generated_at": datetime.now().isoformat(),
            "expires_at": (datetime.now() + timedelta(hours=self.expiry_hours)).isoformat()
        }

    def create_default_universal_qr(self, db: Session) -> bool:
        """Create default universal QR if not exists"""
        try:
            existing = db.query(UniversalQR).filter(
                UniversalQR.qr_token == self.universal_token
            ).first()

            if not existing:
                universal_qr = UniversalQR(
                    qr_token=self.universal_token,
                    qr_url=f"http://localhost:3000/patient/{self.universal_token}",
                    title="Universal Patient Access",
                    description="Scan this code to access the mood and pain tracker",
                    is_active=True,
                    expires_at=None  # Never expires
                )
                db.add(universal_qr)
                db.commit()

            return True
        except Exception:
            return False

    def get_universal_qr_data(self, base_url: str = "http://localhost:3000") -> Dict[str, Any]:
        """Get universal QR data"""
        return {
            "token": self.universal_token,
            "url": f"{base_url}/patient/{self.universal_token}",
            "title": "Universal Patient Access",
            "description": "Scan this code to access the mood and pain tracker",
            "generated_at": datetime.now().isoformat(),
            "expires_at": None,
            "is_universal": True
        }

    def get_all_universal_qr_codes(self, db: Session) -> list:
        """Get all universal QR codes from database"""
        return db.query(UniversalQR).filter(UniversalQR.is_active == True).all()

    def create_universal_qr(self, db: Session, title: str = None, description: str = None,
                           created_by: int = None, expires_at: datetime = None) -> Optional[UniversalQR]:
        """Create a new universal QR code"""
        try:
            # Generate new unique token
            token = self.generate_unique_token(db)

            universal_qr = UniversalQR(
                qr_token=token,
                qr_url=f"http://localhost:3000/patient/{token}",
                title=title or "Patient Access QR",
                description=description or "Scan this code to access the mood and pain tracker",
                is_active=True,
                expires_at=expires_at,
                created_by=created_by
            )

            db.add(universal_qr)
            db.commit()
            db.refresh(universal_qr)

            return universal_qr
        except Exception as e:
            db.rollback()
            print(f"Error creating universal QR: {e}")
            return None

    def deactivate_universal_qr(self, db: Session, qr_id: int) -> bool:
        """Deactivate a universal QR code"""
        try:
            universal_qr = db.query(UniversalQR).filter(UniversalQR.id == qr_id).first()
            if universal_qr:
                universal_qr.is_active = False
                db.commit()
                return True
            return False
        except Exception:
            return False


# Global instance
qr_service = QRService()