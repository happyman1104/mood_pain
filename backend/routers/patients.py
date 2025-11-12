from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models.patient import Patient
from schemas.patient import PatientCreate, PatientResponse, PatientQRResponse, PatientByTokenResponse, ErrorResponse
from services.qr_service import qr_service
from dependencies.auth import get_current_user, require_permission, require_medical_staff, require_admin
from models.roles import Permission
import os

router = APIRouter()

@router.get("/", response_model=List[PatientResponse])
async def get_patients(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.PATIENT_READ))
):
    """Get all patients with pagination (medical staff only)"""
    patients = db.query(Patient).offset(skip).limit(limit).all()
    return patients

@router.post("/", response_model=PatientResponse)
async def create_patient(
    patient_data: PatientCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.PATIENT_CREATE))
):
    """Create a new patient with QR token (medical staff only)"""
    try:
        # Validate input data
        if not patient_data.name or not patient_data.name.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Patient name is required"
            )

        if patient_data.age < 0 or patient_data.age > 150:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Patient age must be between 0 and 150"
            )

        if not patient_data.room or not patient_data.room.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Patient room is required"
            )

        # Generate unique QR token
        qr_token = qr_service.generate_unique_token(db)
        if not qr_token:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to generate unique QR token"
            )

        # Create new patient
        new_patient = Patient(
            name=patient_data.name.strip(),
            age=patient_data.age,
            room=patient_data.room.strip(),
            qr_token=qr_token
        )

        db.add(new_patient)
        db.commit()
        db.refresh(new_patient)

        return new_patient
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create patient: {str(e)}"
        )

@router.get("/{patient_id}", response_model=PatientResponse)
async def get_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.PATIENT_READ))
):
    """Get patient by ID (medical staff only)"""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    return patient

@router.post("/{patient_id}/qrcode", response_model=PatientQRResponse)
async def generate_qr_code(
    patient_id: int,
    db: Session = Depends(get_db),
    base_url: str = "http://localhost:3000",
    current_user = Depends(require_permission(Permission.QR_GENERATE))
):
    """Generate or regenerate QR code for patient (medical staff only)"""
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

@router.get("/{patient_id}/qrcode", response_model=PatientQRResponse)
async def get_existing_qr_code(
    patient_id: int,
    db: Session = Depends(get_db),
    base_url: str = "http://localhost:3000",
    current_user = Depends(require_permission(Permission.QR_GENERATE))
):
    """Get existing QR code for patient (medical staff only)"""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )

    if not patient.qr_token:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="QR token not generated for this patient"
        )

    # Get QR data
    qr_data = qr_service.get_qr_data(patient.qr_token, base_url)

    return PatientQRResponse(
        patient_id=patient_id,
        qr_token=patient.qr_token,
        qr_url=qr_data["url"],
        generated_at=qr_data["generated_at"],
        expires_at=qr_data["expires_at"]
    )

@router.put("/{patient_id}", response_model=PatientResponse)
async def update_patient(
    patient_id: int,
    patient_data: PatientCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.PATIENT_UPDATE))
):
    """Update patient information (medical staff only)"""
    try:
        # Validate input data
        if not patient_data.name or not patient_data.name.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Patient name is required"
            )

        if patient_data.age < 0 or patient_data.age > 150:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Patient age must be between 0 and 150"
            )

        if not patient_data.room or not patient_data.room.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Patient room is required"
            )

        patient = db.query(Patient).filter(Patient.id == patient_id).first()
        if not patient:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Patient not found"
            )

        patient.name = patient_data.name.strip()
        patient.age = patient_data.age
        patient.room = patient_data.room.strip()

        db.commit()
        db.refresh(patient)
        return patient
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update patient: {str(e)}"
        )

@router.get("/token/{token}", response_model=PatientByTokenResponse)
async def get_patient_by_token(
    token: str,
    db: Session = Depends(get_db)
):
    """Get patient by QR token (public endpoint for patient login)"""
    from services.qr_service import qr_service

    patient = qr_service.validate_token(db, token)
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid or expired QR token"
        )

    return PatientByTokenResponse(
        id=patient.id,
        name=patient.name,
        age=patient.age,
        room=patient.room,
        created_at=patient.created_at
    )

@router.post("/{patient_id}/generate-qr", response_model=PatientResponse)
async def generate_qr_code_for_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.QR_GENERATE))
):
    """Generate or regenerate QR code for patient (medical staff only)"""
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

    # Update patient with new token
    patient.qr_token = new_token
    db.commit()
    db.refresh(patient)

    return patient

@router.delete("/{patient_id}")
async def delete_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.PATIENT_DELETE))
):
    """Delete patient (admin only)"""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )

    db.delete(patient)
    db.commit()
    return {"message": "Patient deleted successfully"}