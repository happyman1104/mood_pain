from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class PatientBase(BaseModel):
    name: str
    age: int
    room: str


class PatientCreate(PatientBase):
    pass


class PatientResponse(PatientBase):
    id: int
    qr_token: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class PatientQRResponse(BaseModel):
    patient_id: int
    qr_token: str
    qr_url: str
    generated_at: str
    expires_at: str

    class Config:
        from_attributes = True


class PatientByTokenResponse(BaseModel):
    id: int
    name: str
    age: int
    room: str
    created_at: datetime

    class Config:
        from_attributes = True


class ErrorResponse(BaseModel):
    detail: str
    status_code: int = 404