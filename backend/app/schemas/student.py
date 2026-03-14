from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import date, datetime
from decimal import Decimal

class StudentBase(BaseModel):
    """Base student schema with common fields"""
    full_name: str = Field(..., min_length=2, max_length=100)
    date_of_birth: date
    gender: str = Field(..., pattern="^(Male|Female|Other)$")
    blood_group: Optional[str] = Field(None, max_length=5)
    hostel_or_dayscholar: str = Field(..., pattern="^(Hostel|Day Scholar)$")
    
    # Contact
    personal_email: EmailStr
    university_email: Optional[EmailStr] = None
    mobile_number: str = Field(..., pattern="^[0-9]{10}$")
    alternate_number: Optional[str] = Field(None, pattern="^[0-9]{10}$")
    current_address: str = Field(..., min_length=10)
    permanent_address: str = Field(..., min_length=10)
    parent_name: str = Field(..., min_length=2, max_length=100)
    parent_contact: str = Field(..., pattern="^[0-9]{10}$")
    
    # Academic
    programme: str = Field(..., pattern="^(MCA|MSc Data Science|MSc Computer Science)$")
    year_of_study: str = Field(..., pattern="^(1st Year|2nd Year)$")
    batch: str = Field(..., pattern="^[0-9]{4}-[0-9]{4}$")
    admission_date: date
    current_semester: str = Field(..., pattern="^[1-4]$")
    
    # UG Background
    ug_degree: Optional[str] = Field(None, max_length=50)
    ug_specialization: Optional[str] = Field(None, max_length=100)
    ug_university: Optional[str] = Field(None, max_length=150)
    ug_percentage: Optional[Decimal] = Field(None, ge=0, le=100)
    ug_year_of_passing: Optional[int] = Field(None, ge=2000, le=2030)

class StudentCreate(StudentBase):
    """Schema for creating a student"""
    student_id: str = Field(..., pattern="^(MCA|MSDS|MSCS)[0-9]{5}$")

class StudentUpdate(BaseModel):
    """Schema for updating student (all fields optional)"""
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    date_of_birth: Optional[date] = None
    gender: Optional[str] = Field(None, pattern="^(Male|Female|Other)$")
    blood_group: Optional[str] = Field(None, max_length=5)
    hostel_or_dayscholar: Optional[str] = Field(None, pattern="^(Hostel|Day Scholar)$")
    
    personal_email: Optional[EmailStr] = None
    university_email: Optional[EmailStr] = None
    mobile_number: Optional[str] = Field(None, pattern="^[0-9]{10}$")
    alternate_number: Optional[str] = Field(None, pattern="^[0-9]{10}$")
    current_address: Optional[str] = Field(None, min_length=10)
    permanent_address: Optional[str] = Field(None, min_length=10)
    parent_name: Optional[str] = Field(None, min_length=2, max_length=100)
    parent_contact: Optional[str] = Field(None, pattern="^[0-9]{10}$")
    
    programme: Optional[str] = Field(None, pattern="^(MCA|MSc Data Science|MSc Computer Science)$")
    year_of_study: Optional[str] = Field(None, pattern="^(1st Year|2nd Year)$")
    batch: Optional[str] = Field(None, pattern="^[0-9]{4}-[0-9]{4}$")
    current_semester: Optional[str] = Field(None, pattern="^[1-4]$")
    status: Optional[str] = Field(None, pattern="^(Active|Inactive|Graduated|Discontinued)$")
    
    ug_degree: Optional[str] = Field(None, max_length=50)
    ug_specialization: Optional[str] = Field(None, max_length=100)
    ug_university: Optional[str] = Field(None, max_length=150)
    ug_percentage: Optional[Decimal] = Field(None, ge=0, le=100)
    ug_year_of_passing: Optional[int] = Field(None, ge=2000, le=2030)

class StudentResponse(StudentBase):
    """Schema for student response"""
    id: int
    student_id: str
    qr_code_hash: str
    profile_photo_url: Optional[str] = None
    department: str
    cgpa: Decimal
    status: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class StudentListResponse(BaseModel):
    """Schema for paginated student list"""
    total: int
    page: int
    limit: int
    students: list[StudentResponse]

class StudentQRScanResponse(BaseModel):
    """Limited info for QR scan (privacy)"""
    student_id: str
    full_name: str
    programme: str
    year_of_study: str
    mobile_number: str
    hostel_or_dayscholar: str
    profile_photo_url: Optional[str] = None
    status: str
