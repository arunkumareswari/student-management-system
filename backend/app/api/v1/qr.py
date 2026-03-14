# app/api/v1/qr.py - QR Code Endpoints
"""
QR Code related operations:
- Scan QR and get limited student info (public access)
- Generate QR code image
- Download QR code
- Regenerate QR hash
"""

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse, FileResponse
from sqlalchemy.orm import Session
from io import BytesIO
import os

from app.api.deps import get_db, get_current_admin
from app.schemas.student import StudentQRScanResponse, StudentResponse
from app.models.student import Student
from app.models.admin import Admin
from app.utils.qr_generator import generate_qr_image, generate_qr_hash
from app.config import settings

router = APIRouter()


@router.get("/scan/{qr_hash}", response_model=StudentQRScanResponse)
async def scan_qr_code(
    qr_hash: str,
    db: Session = Depends(get_db)
):
    """
    Scan QR code and get limited student information
    
    **PUBLIC ENDPOINT** - No authentication required
    
    Returns only:
    - Student ID, Name, Programme, Year
    - Mobile number, Hostel/Day Scholar
    - Profile photo
    - Status
    
    Does NOT return:
    - Email addresses
    - Full address
    - Parent details
    - Academic records
    - CGPA
    """
    student = db.query(Student).filter(Student.qr_code_hash == qr_hash).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid QR code or student not found"
        )
    
    # Check if student is active
    if student.status != "Active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Student status: {student.status}"
        )
    
    # Return limited information only
    return {
        "student_id": student.student_id,
        "full_name": student.full_name,
        "programme": student.programme,
        "year_of_study": student.year_of_study,
        "mobile_number": student.mobile_number,
        "hostel_or_dayscholar": student.hostel_or_dayscholar,
        "profile_photo_url": student.profile_photo_url,
        "status": student.status
    }


@router.get("/image/{student_id}")
async def get_qr_image(
    student_id: str,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Generate and return QR code image for a student
    
    **ADMIN ONLY**
    
    - Returns PNG image
    - Can be embedded in ID cards
    - Downloads automatically
    """
    student = db.query(Student).filter(Student.student_id == student_id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student {student_id} not found"
        )
    
    # Generate QR image from hash
    qr_image = generate_qr_image(student.qr_code_hash)
    
    return StreamingResponse(
        qr_image,
        media_type="image/png",
        headers={
            "Content-Disposition": f"attachment; filename={student_id}_qr.png"
        }
    )


@router.get("/download/{student_id}")
async def download_qr_code(
    student_id: str,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Download QR code as PNG file
    
    **ADMIN ONLY**
    
    Same as /image but with explicit download headers
    """
    student = db.query(Student).filter(Student.student_id == student_id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student {student_id} not found"
        )
    
    qr_image = generate_qr_image(student.qr_code_hash)
    
    return StreamingResponse(
        qr_image,
        media_type="image/png",
        headers={
            "Content-Disposition": f"attachment; filename={student_id}_qr_code.png"
        }
    )


@router.post("/regenerate/{student_id}", response_model=StudentResponse)
async def regenerate_qr_hash(
    student_id: str,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Regenerate QR hash for a student
    
    **ADMIN ONLY**
    
    Use cases:
    - QR code compromised
    - Lost ID card
    - Security reasons
    
    Warning: Old QR code will no longer work!
    """
    student = db.query(Student).filter(Student.student_id == student_id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student {student_id} not found"
        )
    
    # Generate new hash
    new_hash = generate_qr_hash()
    
    # Ensure uniqueness (very unlikely to collide but check anyway)
    existing = db.query(Student).filter(Student.qr_code_hash == new_hash).first()
    while existing:
        new_hash = generate_qr_hash()
        existing = db.query(Student).filter(Student.qr_code_hash == new_hash).first()
    
    # Update student
    old_hash = student.qr_code_hash
    student.qr_code_hash = new_hash
    db.commit()
    db.refresh(student)
    
    return student


@router.get("/verify/{qr_hash}")
async def verify_qr_code(
    qr_hash: str,
    db: Session = Depends(get_db)
):
    """
    Verify if QR code is valid
    
    **PUBLIC ENDPOINT**
    
    Returns basic validation without exposing student data
    """
    student = db.query(Student).filter(Student.qr_code_hash == qr_hash).first()
    
    if not student:
        return {
            "valid": False,
            "message": "Invalid QR code"
        }
    
    if student.status != "Active":
        return {
            "valid": False,
            "message": f"Student status: {student.status}"
        }
    
    return {
        "valid": True,
        "message": "Valid QR code",
        "student_id": student.student_id
    }


@router.get("/bulk-download")
async def bulk_download_qr_codes(
    programme: str = None,
    year: str = None,
    batch: str = None,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Generate ZIP file with QR codes for multiple students
    
    **ADMIN ONLY**
    
    Filters:
    - programme: MCA, MSc Data Science, MSc Computer Science
    - year: 1st Year, 2nd Year
    - batch: 2024-2026
    
    TODO: Implement ZIP generation
    Currently returns list of students for which QR codes would be generated
    """
    query = db.query(Student).filter(Student.status == "Active")
    
    if programme:
        query = query.filter(Student.programme == programme)
    if year:
        query = query.filter(Student.year_of_study == year)
    if batch:
        query = query.filter(Student.batch == batch)
    
    students = query.all()
    
    return {
        "message": "Bulk download endpoint",
        "total_students": len(students),
        "students": [
            {
                "student_id": s.student_id,
                "full_name": s.full_name,
                "programme": s.programme
            }
            for s in students
        ],
        "note": "ZIP generation to be implemented"
    }
