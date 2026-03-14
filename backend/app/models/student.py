from sqlalchemy import Column, Integer, String, Date, Enum, Text, DECIMAL, TIMESTAMP, Boolean
from sqlalchemy.sql import func
from app.database import Base
import enum

class GenderEnum(str, enum.Enum):
    MALE = "Male"
    FEMALE = "Female"
    OTHER = "Other"

class HostelStatusEnum(str, enum.Enum):
    HOSTEL = "Hostel"
    DAY_SCHOLAR = "Day Scholar"

class ProgrammeEnum(str, enum.Enum):
    MCA = "MCA"
    MSC_DS = "MSc Data Science"
    MSC_CS = "MSc Computer Science"

class YearEnum(str, enum.Enum):
    FIRST = "1st Year"
    SECOND = "2nd Year"

class SemesterEnum(str, enum.Enum):
    ONE = "1"
    TWO = "2"
    THREE = "3"
    FOUR = "4"

class StatusEnum(str, enum.Enum):
    ACTIVE = "Active"
    INACTIVE = "Inactive"
    GRADUATED = "Graduated"
    DISCONTINUED = "Discontinued"

class Student(Base):
    __tablename__ = "students"
    
    # Primary Key
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    
    # Unique Identifiers
    student_id = Column(String(20), unique=True, nullable=False, index=True)
    qr_code_hash = Column(String(255), unique=True, nullable=False, index=True)
    
    # Personal Information
    full_name = Column(String(100), nullable=False)
    date_of_birth = Column(Date, nullable=False)
    gender = Column(Enum(GenderEnum), nullable=False)
    blood_group = Column(String(5))
    hostel_or_dayscholar = Column(Enum(HostelStatusEnum), nullable=False)
    profile_photo_url = Column(String(255))
    
    # Contact Information
    personal_email = Column(String(100), nullable=False)
    university_email = Column(String(100))
    mobile_number = Column(String(15), nullable=False)
    alternate_number = Column(String(15))
    current_address = Column(Text, nullable=False)
    permanent_address = Column(Text, nullable=False)
    parent_name = Column(String(100), nullable=False)
    parent_contact = Column(String(15), nullable=False)
    
    # Academic Information
    programme = Column(Enum(ProgrammeEnum), nullable=False)
    department = Column(String(50), default="Computer Science", nullable=False)
    year_of_study = Column(Enum(YearEnum), nullable=False)
    batch = Column(String(20), nullable=False)
    admission_date = Column(Date, nullable=False)
    current_semester = Column(Enum(SemesterEnum), nullable=False)
    cgpa = Column(DECIMAL(4, 2), default=0.00)
    
    # UG Educational Background
    ug_degree = Column(String(50))
    ug_specialization = Column(String(100))
    ug_university = Column(String(150))
    ug_percentage = Column(DECIMAL(5, 2))
    ug_year_of_passing = Column(Integer)
    
    # System Fields
    status = Column(Enum(StatusEnum), default=StatusEnum.ACTIVE)
    created_by = Column(Integer)  # Admin ID
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())
