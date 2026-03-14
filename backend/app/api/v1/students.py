# app/api/v1/students.py - Student Management Endpoints
"""
Complete CRUD operations for student management
- Create new student with QR generation
- List students with filters & pagination
- Get student details
- Update student
- Delete student
- Export students
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query, File, UploadFile
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import Optional, List
import os

from app.api.deps import get_db, get_current_admin
from app.schemas.student import (
    StudentCreate, StudentUpdate, StudentResponse,
    StudentListResponse, StudentQRScanResponse
)
from app.models.student import Student, StatusEnum
from app.models.admin import Admin
from app.utils.qr_generator import generate_qr_hash
from app.utils.file_upload import save_upload_file, delete_file

router = APIRouter()


@router.post("", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
async def create_student(
    student_data: StudentCreate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Create a new student
    
    - Generates unique QR code hash
    - Validates student ID uniqueness
    - Stores all student information
    - Returns created student with QR hash
    """
    # Check if student_id already exists
    existing_student = db.query(Student).filter(
        Student.student_id == student_data.student_id
    ).first()
    
    if existing_student:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Student ID {student_data.student_id} already exists"
        )
    
    # Check if email already exists
    existing_email = db.query(Student).filter(
        or_(
            Student.personal_email == student_data.personal_email,
            Student.university_email == student_data.university_email
        )
    ).first()
    
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Generate unique QR hash
    qr_hash = generate_qr_hash()
    
    # Create student object
    new_student = Student(
        **student_data.model_dump(),
        qr_code_hash=qr_hash,
        department="Computer Science",
        created_by=current_admin.id
    )
    
    db.add(new_student)
    db.commit()
    db.refresh(new_student)
    
    return new_student


@router.get("", response_model=StudentListResponse)
async def get_students(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
    # Filters
    programme: Optional[str] = Query(None, description="Filter by programme"),
    year: Optional[str] = Query(None, description="Filter by year of study"),
    batch: Optional[str] = Query(None, description="Filter by batch"),
    status: Optional[str] = Query(None, description="Filter by status"),
    hostel: Optional[str] = Query(None, description="Filter by hostel/day scholar"),
    search: Optional[str] = Query(None, description="Search by name or student ID"),
    # Pagination
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=1000, description="Items per page")
):
    """
    Get list of students with filters and pagination
    
    - Supports filtering by programme, year, batch, status
    - Search by name or student ID
    - Paginated results
    """
    # Base query
    query = db.query(Student)
    
    # Apply filters
    if programme:
        query = query.filter(Student.programme == programme)
    
    if year:
        query = query.filter(Student.year_of_study == year)
    
    if batch:
        query = query.filter(Student.batch == batch)
    
    if status:
        query = query.filter(Student.status == status)
    
    if hostel:
        query = query.filter(Student.hostel_or_dayscholar == hostel)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Student.full_name.ilike(search_term),
                Student.student_id.ilike(search_term)
            )
        )
    
    # Get total count
    total = query.count()
    
    # Apply pagination
    offset = (page - 1) * limit
    students = query.order_by(Student.created_at.desc()).offset(offset).limit(limit).all()
    
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "students": students
    }


@router.get("/sid/{student_id}", response_model=StudentResponse)
async def get_student_by_student_id(
    student_id: str,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Get student details by student ID (e.g., MCA24001)
    """
    student = db.query(Student).filter(Student.student_id == student_id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student with ID {student_id} not found"
        )
    
    return student


@router.get("/stats/summary")
async def get_students_summary(
    batch: Optional[str] = Query(None, description="Filter statistics by batch (comma-separated for multiple)"),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Get student statistics summary
    
    - Supports filtering by batch (single or multiple)
    - Total students
    - Programme-wise distribution
    - Year-wise distribution
    - Status-wise count
    """
    # Base query for stats
    base_query = db.query(Student)
    if batch:
        batch_list = [b.strip() for b in batch.split(',')]
        if len(batch_list) > 1:
            base_query = base_query.filter(Student.batch.in_(batch_list))
        else:
            base_query = base_query.filter(Student.batch == batch_list[0])
    
    total = base_query.count()
    active = base_query.filter(Student.status == "Active").count()
    graduated = base_query.filter(Student.status == "Graduated").count()
    inactive = base_query.filter(Student.status == "Inactive").count()
    discontinued = base_query.filter(Student.status == "Discontinued").count()
    
    # Programme distribution
    mca = base_query.filter(Student.programme == "MCA").count()
    msds = base_query.filter(Student.programme == "MSc Data Science").count()
    mscs = base_query.filter(Student.programme == "MSc Computer Science").count()
    
    # Year distribution (only for active students)
    first_year = base_query.filter(Student.year_of_study == "1st Year", Student.status == "Active").count()
    second_year = base_query.filter(Student.year_of_study == "2nd Year", Student.status == "Active").count()
    
    # Hostel distribution
    hostel = base_query.filter(Student.hostel_or_dayscholar == "Hostel").count()
    day_scholar = base_query.filter(Student.hostel_or_dayscholar == "Day Scholar").count()
    
    return {
        "total_students": total,
        "active_students": active,
        "graduated_students": graduated,
        "inactive_students": inactive,
        "discontinued_students": discontinued,
        "programme_distribution": {
            "MCA": mca,
            "MSc Data Science": msds,
            "MSc Computer Science": mscs
        },
        "year_distribution": {
            "1st Year": first_year,
            "2nd Year": second_year
        },
        "hostel_students": hostel,
        "day_scholars": day_scholar
    }


@router.get("/{id}", response_model=StudentResponse)
async def get_student(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Get student details by database ID
    """
    student = db.query(Student).filter(Student.id == id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student with ID {id} not found"
        )
    
    return student


@router.put("/{id}", response_model=StudentResponse)
async def update_student(
    id: int,
    student_data: StudentUpdate,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Update student information
    
    - Only updates fields that are provided
    - Validates email uniqueness if changed
    """
    student = db.query(Student).filter(Student.id == id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student with ID {id} not found"
        )
    
    # Get update data (exclude None values)
    update_data = student_data.model_dump(exclude_unset=True)
    
    # Check email uniqueness if being updated
    if 'personal_email' in update_data or 'university_email' in update_data:
        existing = db.query(Student).filter(
            Student.id != id,
            or_(
                Student.personal_email == update_data.get('personal_email', student.personal_email),
                Student.university_email == update_data.get('university_email', student.university_email)
            )
        ).first()
        
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered with another student"
            )
    
    # Update fields
    for field, value in update_data.items():
        setattr(student, field, value)
    
    db.commit()
    db.refresh(student)
    
    return student


@router.delete("/{id}", status_code=status.HTTP_200_OK)
async def delete_student(
    id: int,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Delete student (soft delete by changing status)
    
    - Changes status to 'Inactive'
    - Preserves data for records
    """
    student = db.query(Student).filter(Student.id == id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student with ID {id} not found"
        )
    
    # Soft delete - change status to Inactive
    student.status = StatusEnum.INACTIVE
    db.commit()
    
    return {
        "message": "Student deleted successfully",
        "student_id": student.student_id
    }


@router.patch("/{id}/status", response_model=StudentResponse)
async def update_student_status(
    id: int,
    new_status: str = Query(..., regex="^(Active|Inactive|Graduated|Discontinued)$"),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Update student status
    
    - Change status: Active, Inactive, Graduated, Discontinued
    """
    student = db.query(Student).filter(Student.id == id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student with ID {id} not found"
        )
    
    student.status = new_status
    db.commit()
    db.refresh(student)
    
    return student


@router.post("/{id}/photo", response_model=StudentResponse)
async def upload_profile_photo(
    id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """
    Upload/Update student profile photo
    
    - Accepts: PNG, JPG, JPEG, GIF
    - Max size: 2MB
    - Automatically deletes old photo
    """
    student = db.query(Student).filter(Student.id == id).first()
    
    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Student with ID {id} not found"
        )
    
    # Delete old photo if exists
    if student.profile_photo_url:
        old_photo_path = student.profile_photo_url.replace("/uploads/profiles/", "uploads/profiles/")
        delete_file(old_photo_path)
    
    # Save new photo
    try:
        file_path = await save_upload_file(file)
        student.profile_photo_url = file_path
        db.commit()
        db.refresh(student)
        
        return student
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )



