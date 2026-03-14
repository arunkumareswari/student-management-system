from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class CourseBase(BaseModel):
    course_code: str = Field(..., pattern="^[A-Z0-9-]{3,20}$")
    course_name: str = Field(..., min_length=3, max_length=150)
    programme: str = Field(..., pattern="^(MCA|MSc Data Science|MSc Computer Science)$")
    semester: str = Field(..., pattern="^[1-4]$")
    batch: Optional[str] = Field(None, pattern="^[0-9]{4}-[0-9]{4}$")  # Optional for existing courses
    credits: int = Field(..., ge=1, le=6)
    course_type: str = Field(..., pattern="^(Theory|Lab|Project|Elective)$")
    max_internal_marks: int = Field(25, ge=0, le=50)
    max_external_marks: int = Field(75, ge=0, le=100)
    total_marks: int = Field(100, ge=0, le=150)

class CourseCreate(CourseBase):
    pass

class CourseUpdate(BaseModel):
    course_name: Optional[str] = Field(None, min_length=3, max_length=150)
    batch: Optional[str] = Field(None, pattern="^[0-9]{4}-[0-9]{4}$")
    credits: Optional[int] = Field(None, ge=1, le=6)
    course_type: Optional[str] = Field(None, pattern="^(Theory|Lab|Project|Elective)$")
    max_internal_marks: Optional[int] = Field(None, ge=0, le=50)
    max_external_marks: Optional[int] = Field(None, ge=0, le=100)
    total_marks: Optional[int] = Field(None, ge=0, le=150)

class CourseResponse(CourseBase):
    id: int
    batch: Optional[str] = "2024-2026"  # Default for display
    is_archived: bool = False
    created_at: datetime
    
    class Config:
        from_attributes = True
