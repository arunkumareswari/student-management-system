from sqlalchemy.orm import Session
from app.models.marks import StudentMarks
from app.models.course import Course
from app.models.semester import StudentSemester
from app.models.student import Student
from app.services.grade_calculator import GradeCalculator
from decimal import Decimal
from typing import Optional

class MarksService:
    """Service for managing student marks and grade calculations"""
    
    @staticmethod
    def create_marks_entry(db: Session, student_id: int, course_id: int,
                          semester_number: str, internal_1: Decimal,
                          internal_2: Decimal, internal_3: Decimal,
                          assignment: Decimal, seminar: Decimal,
                          attendance: Decimal,
                          external_marks: Decimal, exam_month: str, 
                          external_obe_data: Optional[list] = None) -> StudentMarks:
        """
        Create a new marks entry with specialized internal scaling
        """
        # Calculate specialized internal marks
        # 1. Best of 2 CIAs scaled to 5 (Max 25 -> 5)
        cia_score = Decimal(max(internal_1, internal_2)) / Decimal('5.0')
        
        # 2. Model Exam scaled to 5 (Max 75 -> 5)
        model_score = Decimal(internal_3) / Decimal('15.0')
        
        # 3. Sum all components
        internal_marks = cia_score + model_score + assignment + seminar + attendance
        
        # Validate marks
        validation = GradeCalculator.validate_marks(
            internal_1, internal_2, internal_3, 
            assignment, seminar, attendance, external_marks
        )
        if not validation['valid']:
            raise ValueError(", ".join(validation['errors']))
        
        # Get course details for credits
        course = db.query(Course).filter(Course.id == course_id).first()
        if not course:
            raise ValueError("Course not found")
        
        # Calculate total marks
        total_marks = internal_marks + external_marks
        
        # Calculate grade and grade point
        grade, grade_point = GradeCalculator.calculate_grade(total_marks)
        
        # Calculate credit points
        credit_points = GradeCalculator.calculate_credit_points(grade_point, course.credits)
        
        # Determine exam status
        exam_status = GradeCalculator.get_exam_status(internal_marks, external_marks, total_marks)
        
        # Create marks entry
        marks = StudentMarks(
            student_id=student_id,
            course_id=course_id,
            semester_number=semester_number,
            internal_1=internal_1,
            internal_2=internal_2,
            internal_3=internal_3,
            internal_marks=internal_marks,
            external_marks=external_marks,
            assignment=assignment,
            seminar=seminar,
            attendance=attendance,
            total_marks=total_marks,
            grade=grade,
            grade_point=grade_point,
            credit_points=credit_points,
            exam_status=exam_status,
            exam_month=exam_month,
            attempt_number=1,
            external_obe_data=external_obe_data
        )
        
        db.add(marks)
        db.commit()
        db.refresh(marks)
        
        return marks
    
    @staticmethod
    def update_marks_entry(db: Session, marks_id: int, 
                           internal_1: Optional[Decimal] = None,
                           internal_2: Optional[Decimal] = None,
                           internal_3: Optional[Decimal] = None,
                           assignment: Optional[Decimal] = None,
                           seminar: Optional[Decimal] = None,
                           attendance: Optional[Decimal] = None,
                           external_marks: Optional[Decimal] = None,
                           external_obe_data: Optional[list] = None) -> StudentMarks:
        """
        Update marks entry and recalculate grade
        """
        marks = db.query(StudentMarks).filter(StudentMarks.id == marks_id).first()
        if not marks:
            raise ValueError("Marks entry not found")
        
        # Update marks if provided
        if internal_1 is not None:
            marks.internal_1 = internal_1
        if internal_2 is not None:
            marks.internal_2 = internal_2
        if internal_3 is not None:
            marks.internal_3 = internal_3
        if assignment is not None:
            marks.assignment = assignment
        if seminar is not None:
            marks.seminar = seminar
        if attendance is not None:
            marks.attendance = attendance
            
        # Recalculate internal total
        cia_score = Decimal(max(marks.internal_1, marks.internal_2)) / Decimal('5.0')
        model_score = Decimal(marks.internal_3) / Decimal('15.0')
        marks.internal_marks = cia_score + model_score + marks.assignment + marks.seminar + marks.attendance
            
        if external_marks is not None:
            marks.external_marks = external_marks
            
        if external_obe_data is not None:
            marks.external_obe_data = external_obe_data
        
        # Recalculate
        total_marks = marks.internal_marks + marks.external_marks
        grade, grade_point = GradeCalculator.calculate_grade(total_marks)
        
        course = db.query(Course).filter(Course.id == marks.course_id).first()
        credit_points = GradeCalculator.calculate_credit_points(grade_point, course.credits)
        exam_status = GradeCalculator.get_exam_status(marks.internal_marks, marks.external_marks, total_marks)
        
        marks.total_marks = total_marks
        marks.grade = grade
        marks.grade_point = grade_point
        marks.credit_points = credit_points
        marks.exam_status = exam_status
        
        db.commit()
        db.refresh(marks)
        
        return marks
    
    @staticmethod
    def calculate_semester_sgpa(db: Session, student_id: int, semester_number: str) -> Decimal:
        """
        Calculate SGPA for a semester and update semester record
        
        Args:
            db: Database session
            student_id: Student ID
            semester_number: Semester number
            
        Returns:
            Calculated SGPA
        """
        # Get all marks for the semester
        marks_list = db.query(StudentMarks, Course).join(
            Course, StudentMarks.course_id == Course.id
        ).filter(
            StudentMarks.student_id == student_id,
            StudentMarks.semester_number == semester_number
        ).all()
        
        if not marks_list:
            return Decimal('0.00')
        
        # Prepare data for SGPA calculation
        marks_data = []
        total_arrears = 0
        credits_earned = 0
        
        for marks, course in marks_list:
            marks_data.append({
                'grade_point': float(marks.grade_point),
                'credits': course.credits,
                'exam_status': marks.exam_status
            })
            
            if marks.exam_status == 'Pass':
                credits_earned += course.credits
            elif marks.exam_status == 'Arrear':
                total_arrears += 1
        
        # Calculate SGPA
        sgpa = GradeCalculator.calculate_sgpa(marks_data)
        
        # Update semester record
        semester = db.query(StudentSemester).filter(
            StudentSemester.student_id == student_id,
            StudentSemester.semester_number == semester_number
        ).first()
        
        if semester:
            semester.sgpa = sgpa
            semester.credits_earned = credits_earned
            semester.total_arrears = total_arrears
            db.commit()
        
        return sgpa
    
    @staticmethod
    def calculate_student_cgpa(db: Session, student_id: int) -> Decimal:
        """
        Calculate overall CGPA for a student and update student record
        
        Args:
            db: Database session
            student_id: Student ID
            
        Returns:
            Calculated CGPA
        """
        # Get all completed semesters
        semesters = db.query(StudentSemester).filter(
            StudentSemester.student_id == student_id,
            StudentSemester.status == "Completed"
        ).all()
        
        if not semesters:
            return Decimal('0.00')
        
        # Prepare data for CGPA calculation
        semester_data = [
            {
                'sgpa': float(sem.sgpa),
                'credits_earned': sem.credits_earned
            }
            for sem in semesters
        ]
        
        # Calculate CGPA
        cgpa = GradeCalculator.calculate_cgpa(semester_data)
        
        # Update student record
        student = db.query(Student).filter(Student.id == student_id).first()
        if student:
            student.cgpa = cgpa
            db.commit()
        
        return cgpa
