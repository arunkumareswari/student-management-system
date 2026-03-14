# Marks routes
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from ...database import get_db
from ...api.deps import get_current_admin
from ...models.admin import Admin
from ...schemas.marks import MarksCreate, MarksUpdate, MarksResponse, StudentMarksDetailResponse
from ...services.marks_service import MarksService
from ...models.marks import StudentMarks
from ...models.course import Course

router = APIRouter(tags=["Marks & Grades"])

@router.post("", response_model=MarksResponse, status_code=status.HTTP_201_CREATED)
def add_marks(
    marks: MarksCreate, 
    db: Session = Depends(get_db),
    current_user: Admin = Depends(get_current_admin)
):
    """
    Add marks for a student in a course.
    Automatically calculates Grade, Grade Point, and updates SGPA/CGPA.
    Requires authentication.
    """
    try:
        # Create marks entry
        new_marks = MarksService.create_marks_entry(
            db, 
            student_id=marks.student_id,
            course_id=marks.course_id,
            semester_number=marks.semester_number,
            internal_1=marks.internal_1,
            internal_2=marks.internal_2,
            internal_3=marks.internal_3,
            assignment=marks.assignment,
            seminar=marks.seminar,
            attendance=marks.attendance,
            external_marks=marks.external_marks,
            exam_month=marks.exam_month,
            external_obe_data=[q.model_dump() for q in marks.external_obe_data] if marks.external_obe_data else None
        )
        
        # Trigger SGPA/CGPA calculation
        MarksService.calculate_semester_sgpa(db, marks.student_id, marks.semester_number)
        MarksService.calculate_student_cgpa(db, marks.student_id)
        
        return new_marks
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{marks_id}", response_model=MarksResponse)
def update_marks(
    marks_id: int, 
    marks: MarksUpdate, 
    db: Session = Depends(get_db),
    current_user: Admin = Depends(get_current_admin)
):
    """
    Update marks entry.
    Automatically recalculates Grade, SGPA, CGPA.
    Requires authentication.
    """
    try:
        # Update marks
        updated_marks = MarksService.update_marks_entry(
            db, 
            marks_id, 
            internal_1=marks.internal_1,
            internal_2=marks.internal_2,
            internal_3=marks.internal_3,
            assignment=marks.assignment,
            seminar=marks.seminar,
            attendance=marks.attendance,
            external_marks=marks.external_marks,
            external_obe_data=[q.model_dump() for q in marks.external_obe_data] if marks.external_obe_data else None
        )
        
        # Trigger SGPA/CGPA calculation
        MarksService.calculate_semester_sgpa(db, updated_marks.student_id, updated_marks.semester_number)
        MarksService.calculate_student_cgpa(db, updated_marks.student_id)
        
        return updated_marks
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/student/{student_id}", response_model=List[StudentMarksDetailResponse])
def get_student_marks(
    student_id: int,
    semester: str = Query(None, description="Filter by semester number"),
    db: Session = Depends(get_db),
    current_user: Admin = Depends(get_current_admin)
):
    """
    Get all marks for a student, optionally filtered by semester.
    Includes course details.
    """
    query = db.query(
        StudentMarks.id,
        Course.course_code,
        Course.course_name,
        Course.credits,
        StudentMarks.internal_1,
        StudentMarks.internal_2,
        StudentMarks.internal_3,
        StudentMarks.assignment,
        StudentMarks.seminar,
        StudentMarks.attendance,
        StudentMarks.internal_marks,
        StudentMarks.external_marks,
        StudentMarks.total_marks,
        StudentMarks.grade,
        StudentMarks.grade_point,
        StudentMarks.credit_points,
        StudentMarks.exam_status,
        StudentMarks.external_obe_data
    ).join(Course, StudentMarks.course_id == Course.id).filter(
        StudentMarks.student_id == student_id
    )
    
    if semester:
        query = query.filter(StudentMarks.semester_number == semester)
        
    results = query.all()
    return results
