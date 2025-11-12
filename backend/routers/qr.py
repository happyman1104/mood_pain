from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import Response
from sqlalchemy.orm import Session
import qrcode
import io
from database import get_db
from models.user import User
from services.qr_service import qr_service
from dependencies.auth import get_current_user

router = APIRouter()

@router.get("/universal-qr/image")
async def get_universal_qr_image(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Generate universal QR code image."""
    if not current_user.has_permission("qr:generate"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission to generate QR codes required"
        )

    # Ensure default universal QR exists
    qr_service.create_default_universal_qr(db)
    qr_data = qr_service.get_universal_qr_data()

    # Generate QR code image
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(qr_data["url"])
    qr.make(fit=True)

    # Create image
    img = qr.make_image(fill_color="black", back_color="white")

    # Convert to bytes
    img_buffer = io.BytesIO()
    img.save(img_buffer, format='PNG')
    img_buffer.seek(0)

    return Response(content=img_buffer.getvalue(), media_type="image/png")