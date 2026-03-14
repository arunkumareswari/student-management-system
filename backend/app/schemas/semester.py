from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime
from decimal import Decimal

class SemesterBase(BaseModel):
    student_id: int
    semester_number: str = Field(..., pattern="^[1-4]$")
    academic_year: str = Field(..., pattern="^[0-9]{4}-[0-9]{2}$")
    total_credits: int = Field(..., ge=0, le=30)

class SemesterCreate(SemesterBase):
    pass

class SemesterUpdate(BaseModel):
    status: Optional[str] = Field(None, pattern="^(Ongoing|Completed)$")
    result_published: Optional[bool] = None
    result_date: Optional[date] = None

class SemesterResponse(SemesterBase):
    id: int
    sgpa: Decimal
    credits_earned: int
    status: str
    total_arrears: int
    result_published: bool
    result_date: Optional[date] = None
    created_at: datetime
    
    class Config:
        from_attributes = True
