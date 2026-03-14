from sqlalchemy import Column, Integer, String, DECIMAL, Enum, Boolean, Date, TIMESTAMP, ForeignKey
from sqlalchemy.sql import func
from app.database import Base
import enum

class SemesterStatusEnum(str, enum.Enum):
    ONGOING = "Ongoing"
    COMPLETED = "Completed"

class StudentSemester(Base):
    __tablename__ = "student_semesters"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    semester_number = Column(String(5), nullable=False)
    academic_year = Column(String(20), nullable=False)
    sgpa = Column(DECIMAL(4, 2), default=0.00)
    credits_earned = Column(Integer, default=0)
    total_credits = Column(Integer, default=0)
    status = Column(Enum(SemesterStatusEnum), default=SemesterStatusEnum.ONGOING)
    total_arrears = Column(Integer, default=0)
    result_published = Column(Boolean, default=False)
    result_date = Column(Date, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())
