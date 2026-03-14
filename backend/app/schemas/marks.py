from pydantic import BaseModel, Field, field_validator
from typing import Optional, Any, Dict, List
from datetime import datetime
from decimal import Decimal

class QuestionMark(BaseModel):
    question_number: str
    k_level: str
    max_mark: float
    obtained_mark: float

class MarksBase(BaseModel):
    student_id: int
    course_id: int
    semester_number: str = Field(..., pattern="^[1-4]$")
    internal_1: Decimal = Field(0.00, ge=0, le=25)
    internal_2: Decimal = Field(0.00, ge=0, le=25)
    internal_3: Decimal = Field(0.00, ge=0, le=75)
    assignment: Decimal = Field(0.00, ge=0, le=5)
    seminar: Decimal = Field(0.00, ge=0, le=5)
    attendance: Decimal = Field(0.00, ge=0, le=5)
    internal_marks: Optional[Decimal] = Field(None, ge=0, le=25)
    external_marks: Decimal = Field(..., ge=0, le=75)
    exam_month: str = Field(..., max_length=20)
    external_obe_data: Optional[List[QuestionMark]] = None

class MarksCreate(MarksBase):
    pass

class MarksUpdate(BaseModel):
    internal_1: Optional[Decimal] = Field(None, ge=0, le=25)
    internal_2: Optional[Decimal] = Field(None, ge=0, le=25)
    internal_3: Optional[Decimal] = Field(None, ge=0, le=75)
    assignment: Optional[Decimal] = Field(None, ge=0, le=5)
    seminar: Optional[Decimal] = Field(None, ge=0, le=5)
    attendance: Optional[Decimal] = Field(None, ge=0, le=5)
    internal_marks: Optional[Decimal] = Field(None, ge=0, le=25)
    external_marks: Optional[Decimal] = Field(None, ge=0, le=75)
    exam_status: Optional[str] = Field(None, pattern="^(Pass|Fail|Arrear|Absent|Malpractice)$")
    external_obe_data: Optional[List[QuestionMark]] = None

class MarksResponse(MarksBase):
    id: int
    total_marks: Decimal
    grade: str
    grade_point: Decimal
    credit_points: Decimal
    exam_status: str
    attempt_number: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class BulkMarksCreate(BaseModel):
    """For bulk marks entry"""
    marks_entries: list[MarksCreate]

class StudentMarksDetailResponse(BaseModel):
    """Detailed marks with course info"""
    id: int
    course_code: str
    course_name: str
    credits: int
    internal_1: Decimal
    internal_2: Decimal
    internal_3: Decimal
    assignment: Optional[Decimal] = Decimal('0.00')
    seminar: Optional[Decimal] = Decimal('0.00')
    attendance: Optional[Decimal] = Decimal('0.00')
    internal_marks: Decimal
    external_marks: Decimal
    total_marks: Decimal
    grade: str
    grade_point: Decimal
    credit_points: Decimal
    exam_status: str
    external_obe_data: Optional[List[QuestionMark]] = None
    
    class Config:
        from_attributes = True
