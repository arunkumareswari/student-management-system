from sqlalchemy import Column, Integer, String, Enum, TIMESTAMP, Boolean
from sqlalchemy.sql import func
from app.database import Base
import enum

class CourseTypeEnum(str, enum.Enum):
    THEORY = "Theory"
    LAB = "Lab"
    PROJECT = "Project"
    ELECTIVE = "Elective"

class Course(Base):
    __tablename__ = "courses"
    
    id = Column(Integer, primary_key=True, index=True)
    course_code = Column(String(20), unique=True, nullable=False, index=True)
    course_name = Column(String(150), nullable=False)
    programme = Column(String(50), nullable=False)
    semester = Column(String(5), nullable=False)
    batch = Column(String(20), nullable=True, index=True, default="2024-2026")  # Nullable for existing courses
    credits = Column(Integer, nullable=False)
    course_type = Column(Enum(CourseTypeEnum), nullable=False)
    max_internal_marks = Column(Integer, default=25)
    max_external_marks = Column(Integer, default=75)
    total_marks = Column(Integer, default=100)
    is_archived = Column(Boolean, default=False, index=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
