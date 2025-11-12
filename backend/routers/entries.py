from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.entry import Entry
from models.patient import Patient
from pydantic import BaseModel
from typing import List, Optional
from dependencies.auth import get_current_user, require_permission, require_medical_staff, get_current_user_optional
from models.roles import Permission

router = APIRouter(prefix="/entries", tags=["Entries"])

# ====== Schema untuk validasi data ======
class EntrySchema(BaseModel):
    id: Optional[int]
    patient_id: int
    mood: str
    pain_level: int
    note: Optional[str] = None

    class Config:
        from_attributes = True

class EntryCreate(BaseModel):
    patient_id: int
    mood: str
    pain_level: int
    note: Optional[str] = None

# Helper function to check if user can access patient entries
def can_access_patient_entries(current_user, patient_id: int, db: Session) -> bool:
    """Check if user can access entries for a specific patient"""
    # Medical staff can access all entries
    if current_user and current_user.has_permission(Permission.ENTRY_READ):
        return True

    # Patients can only access their own entries (if we had patient-user relationship)
    # For now, we'll allow authenticated access to patient entries
    return current_user is not None

# ====== Endpoint GET semua entries ======
@router.get("/", response_model=List[EntrySchema])
def get_all_entries(
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.ENTRY_READ))
):
    """Get all entries (medical staff only)"""
    entries = db.query(Entry).order_by(Entry.created_at.desc()).all()
    return entries

# ====== Endpoint POST tambah entry baru ======
@router.post("/", response_model=EntrySchema)
def create_entry(
    entry: EntryCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.ENTRY_CREATE))
):
    """Create new entry (authenticated users with permission)"""
    # Validate patient exists
    patient = db.query(Patient).filter(Patient.id == entry.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    new_entry = Entry(
        patient_id=entry.patient_id,
        mood=entry.mood,
        pain_level=entry.pain_level,
        note=entry.note
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

# Public entry creation endpoint (for patient QR access)
@router.post("/public", response_model=EntrySchema)
def create_entry_public(
    entry: EntryCreate,
    db: Session = Depends(get_db)
):
    """Create new entry (public access for patient QR)"""
    # Validate patient exists
    patient = db.query(Patient).filter(Patient.id == entry.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    new_entry = Entry(
        patient_id=entry.patient_id,
        mood=entry.mood,
        pain_level=entry.pain_level,
        note=entry.note
    )
    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)
    return new_entry

# ====== Endpoint GET berdasarkan patient ID ======
@router.get("/patient/{patient_id}", response_model=List[EntrySchema])
def get_entries_by_patient(
    patient_id: int,
    db: Session = Depends(get_db)
):
    """Get entries for specific patient (public access for demo)"""
    entries = db.query(Entry).filter(Entry.patient_id == patient_id).order_by(Entry.created_at.desc()).all()
    return entries

# ====== Endpoint GET berdasarkan ID ======
@router.get("/{entry_id}", response_model=EntrySchema)
def get_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user_optional)
):
    """Get entry by ID (medical staff or authenticated access)"""
    entry = db.query(Entry).filter(Entry.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")

    # Check if user can access this entry
    if not can_access_patient_entries(current_user, entry.patient_id, db):
        raise HTTPException(status_code=403, detail="Access denied")

    return entry

# ====== Endpoint UPDATE ======
@router.put("/{entry_id}", response_model=EntrySchema)
def update_entry(
    entry_id: int,
    entry_data: EntryCreate,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.ENTRY_UPDATE))
):
    """Update entry (medical staff only)"""
    entry = db.query(Entry).filter(Entry.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")

    # Validate patient exists
    patient = db.query(Patient).filter(Patient.id == entry_data.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    entry.patient_id = entry_data.patient_id
    entry.mood = entry_data.mood
    entry.pain_level = entry_data.pain_level
    entry.note = entry_data.note

    db.commit()
    db.refresh(entry)
    return entry

# ====== Endpoint DELETE ======
@router.delete("/{entry_id}")
def delete_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(require_permission(Permission.ENTRY_DELETE))
):
    """Delete entry (medical staff only)"""
    entry = db.query(Entry).filter(Entry.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")

    db.delete(entry)
    db.commit()
    return {"message": "Entry deleted successfully"}
