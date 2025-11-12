from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models.patient import Patient
from schemas.patient import PatientByTokenResponse, PatientQRResponse
from services.qr_service import qr_service

# Pydantic models for universal QR - consistent with frontend
class UniversalQRResponse(BaseModel):
    type: str
    patient: PatientByTokenResponse = None
    message: str
    is_universal: bool = False
    patients: list = None

class PatientCreate(BaseModel):
    name: str
    age: int
    room: str

router = APIRouter()

@router.get("/by-token/{token}")
async def get_patient_by_token(token: str, db: Session = Depends(get_db)):
    """Get patient by QR token for patient login (supports both individual and universal)"""

    # First try individual QR token
    patient = qr_service.validate_token(db, token)
    if patient:
        return UniversalQRResponse(
            type="individual",
            patient=PatientByTokenResponse(
                id=patient.id,
                name=patient.name,
                age=patient.age,
                room=patient.room,
                created_at=patient.created_at
            ),
            message="Patient authenticated successfully",
            is_universal=False
        )

    # Then try universal QR token
    if qr_service.validate_universal_token(db, token):
        return UniversalQRResponse(
            type="universal",
            message="Universal QR authenticated - please select or create patient",
            is_universal=True
        )

    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Invalid or expired QR token"
    )

@router.post("/create-with-universal-token")
async def create_patient_with_universal_token(
    token: str,
    patient_data: PatientCreate,
    db: Session = Depends(get_db)
):
    """Create a new patient using universal QR token"""

    # Validate universal token
    if not qr_service.validate_universal_token(db, token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid universal QR token"
        )

    # Create new patient
    new_patient = Patient(
        name=patient_data.name,
        age=patient_data.age,
        room=patient_data.room,
        qr_token=token  # Assign the universal token temporarily
    )

    try:
        db.add(new_patient)
        db.commit()
        db.refresh(new_patient)

        return UniversalQRResponse(
            type="new_patient",
            patient=PatientByTokenResponse(
                id=new_patient.id,
                name=new_patient.name,
                age=new_patient.age,
                room=new_patient.room,
                created_at=new_patient.created_at
            ),
            message="Patient created successfully with universal QR token",
            is_universal=True
        )
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create patient: {str(e)}"
        )

@router.get("/list-for-universal/{token}")
async def list_patients_for_universal_token(
    token: str,
    db: Session = Depends(get_db)
):
    """List all patients (for selection when using universal QR)"""

    # Validate universal token
    if not qr_service.validate_universal_token(db, token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid universal QR token"
        )

    # Get all patients for selection
    patients = db.query(Patient).all()

    patient_list = [
        {
            "id": patient.id,
            "name": patient.name,
            "age": patient.age,
            "room": patient.room,
            "created_at": patient.created_at.isoformat() if patient.created_at else None
        }
        for patient in patients
    ]

    return UniversalQRResponse(
        type="patient_list",
        patients=patient_list,
        message="Select a patient from the list",
        is_universal=True
    )

@router.post("/{patient_id}/qrcode", response_model=PatientQRResponse)
async def generate_qr_code(
    patient_id: int,
    db: Session = Depends(get_db),
    base_url: str = "http://localhost:3000"
):
    """Generate or regenerate QR code for patient"""
    # Check if patient exists
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )

    # Generate new token
    new_token = qr_service.regenerate_token(db, patient_id)
    if not new_token:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate QR token"
        )

    # Get QR data
    qr_data = qr_service.get_qr_data(new_token, base_url)

    return PatientQRResponse(
        patient_id=patient_id,
        qr_token=new_token,
        qr_url=qr_data["url"],
        generated_at=qr_data["generated_at"],
        expires_at=qr_data["expires_at"]
    )

@router.get("/{patient_id}/qrcode/image")
async def get_patient_qr_image(
    patient_id: int,
    db: Session = Depends(get_db),
    base_url: str = "http://localhost:3000"
):
    """Generate QR code image for patient"""
    from fastapi.responses import Response
    import qrcode
    import io

    # Check if patient exists
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )

    # Generate token if not exists
    if not patient.qr_token:
        new_token = qr_service.generate_unique_token(db)
        patient.qr_token = new_token
        db.commit()
        token = new_token
    else:
        token = patient.qr_token

    # Generate QR data
    qr_data = qr_service.get_qr_data(token, base_url)
    qr_url = qr_data["url"]

    # Generate QR code image
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(qr_url)
    qr.make(fit=True)

    # Create image
    img = qr.make_image(fill_color="black", back_color="white")

    # Convert to bytes
    img_buffer = io.BytesIO()
    img.save(img_buffer, format='PNG')
    img_buffer.seek(0)

    return Response(content=img_buffer.getvalue(), media_type="image/png")