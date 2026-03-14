# Semester routes
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from ...database import get_db
from ...api.deps import get_current_admin
from ...models.admin import Admin
from ...models.semester import StudentSemester
from ...schemas.semester import SemesterResponse, SemesterUpdate

router = APIRouter(tags=["Semesters"])

@router.get("/student/{student_id}", response_model=List[SemesterResponse])
def get_student_semesters(
    student_id: int, 
    db: Session = Depends(get_db),
    current_user: Admin = Depends(get_current_admin)
):
    """
    Get all semester records for a student.
    Shows SGPA, Credits Earned, Arrears status.
    """
    semesters = db.query(StudentSemester).filter(
        StudentSemester.student_id == student_id
    ).order_by(StudentSemester.semester_number).all()
    
    return semesters

@router.put("/{semester_id}", response_model=SemesterResponse)
def update_semester_status(
    semester_id: int, 
    semester_in: SemesterUpdate,
    db: Session = Depends(get_db),
    current_user: Admin = Depends(get_current_admin)
):
    """
    Update semester status (e.g. mark as Completed, publish results).
    """
    semester = db.query(StudentSemester).filter(StudentSemester.id == semester_id).first()
    if not semester:
        raise HTTPException(status_code=404, detail="Semester record not found")
    
    update_data = semester_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(semester, field, value)
    
    db.commit()
    db.refresh(semester)
    return semester
