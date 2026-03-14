from sqlalchemy import Column, Integer, String, DECIMAL, Enum, TIMESTAMP, ForeignKey, JSON
from sqlalchemy.sql import func
from app.database import Base
import enum

class ExamStatusEnum(str, enum.Enum):
    PASS = "Pass"
    FAIL = "Fail"
    ARREAR = "Arrear"
    ABSENT = "Absent"
    MALPRACTICE = "Malpractice"

class StudentMarks(Base):
    __tablename__ = "student_marks"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    semester_number = Column(String(5), nullable=False)
    
    # Marks
    internal_1 = Column(DECIMAL(5, 2), default=0.00)
    internal_2 = Column(DECIMAL(5, 2), default=0.00)
    internal_3 = Column(DECIMAL(5, 2), default=0.00)
    internal_marks = Column(DECIMAL(5, 2), default=0.00)  # Total Internal (Max 25)
    external_marks = Column(DECIMAL(5, 2), default=0.00)
    
    # Internal Components
    assignment = Column(DECIMAL(5, 2), default=0.00)
    seminar = Column(DECIMAL(5, 2), default=0.00)
    attendance = Column(DECIMAL(5, 2), default=0.00)
    
    external_obe_data = Column(JSON, nullable=True)
    total_marks = Column(DECIMAL(5, 2))  # Will be calculated
    
    # Grading
    grade = Column(String(5))
    grade_point = Column(DECIMAL(3, 2))
    credit_points = Column(DECIMAL(5, 2))
    
    # Status
    exam_status = Column(Enum(ExamStatusEnum), default=ExamStatusEnum.PASS)
    exam_month = Column(String(20))
    attempt_number = Column(Integer, default=1)
    
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    from sqlalchemy import UniqueConstraint
    __table_args__ = (
        UniqueConstraint('student_id', 'course_id', 'semester_number', name='_student_course_semester_uc'),
    )
