# Course routes - Full Implementation
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.schemas.course import CourseCreate, CourseUpdate, CourseResponse
from app.models.course import Course
from app.api.deps import get_current_admin
from app.models.admin import Admin

router = APIRouter(tags=["Courses"])

@router.get("", response_model=List[CourseResponse])
def get_courses(
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin),
    programme: Optional[str] = Query(None),
    semester: Optional[str] = Query(None)
):
    """Get all courses with optional filters"""
    query = db.query(Course)
    
    if programme:
        query = query.filter(Course.programme == programme)
    
    if semester:
        query = query.filter(Course.semester == semester)
    
    return query.order_by(Course.course_code).all()


@router.get("/programme/{programme}/semester/{semester}", response_model=List[CourseResponse])
def get_courses_by_programme_semester(
    programme: str,
    semester: str,
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """Get courses for specific programme and semester"""
    courses = db.query(Course).filter(
        Course.programme == programme,
        Course.semester == semester
    ).order_by(Course.course_code).all()
    
    return courses


@router.post("", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    course: CourseCreate, 
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """Create a new course"""
    # Check if course code already exists
    existing = db.query(Course).filter(Course.course_code == course.course_code).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Course code {course.course_code} already exists"
        )
    
    new_course = Course(**course.model_dump())
    db.add(new_course)
    db.commit()
    db.refresh(new_course)
    return new_course


@router.get("/{course_id}", response_model=CourseResponse)
def get_course(
    course_id: int, 
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """Get course by ID"""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    return course


@router.put("/{course_id}", response_model=CourseResponse)
def update_course(
    course_id: int, 
    course: CourseUpdate, 
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """Update course"""
    db_course = db.query(Course).filter(Course.id == course_id).first()
    if not db_course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    for key, value in course.model_dump(exclude_unset=True).items():
        setattr(db_course, key, value)
    
    db.commit()
    db.refresh(db_course)
    return db_course


@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_course(
    course_id: int, 
    db: Session = Depends(get_db),
    current_admin: Admin = Depends(get_current_admin)
):
    """Delete course"""
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    db.delete(course)
    db.commit()
