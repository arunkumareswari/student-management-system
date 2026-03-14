"""
Grade Calculator Service - Periyar University Grading System
Handles marks to grade conversion, SGPA and CGPA calculations
"""

from decimal import Decimal
from typing import Dict, Tuple

class GradeCalculator:
    """Grade calculation based on Periyar University system"""
    
    # Periyar University Grade Chart
    GRADE_CHART = [
        (90, 100, 'O', 10),   # Outstanding
        (80, 89, 'A+', 9),    # Excellent
        (70, 79, 'A', 8),     # Very Good
        (60, 69, 'B+', 7),    # Good
        (55, 59, 'B', 6),     # Above Average
        (50, 54, 'C', 5),     # Average
        (40, 49, 'P', 4),     # Pass (Not for PG)
        (0, 39, 'U', 0),      # Fail/Reappear
    ]
    
    # Minimum pass criteria
    MIN_PASS_PERCENTAGE = 50
    MIN_INTERNAL = 12.5  # 50% of 25
    MIN_EXTERNAL = 37.5  # 50% of 75
    MIN_TOTAL = 50       # 50% of 100
    
    @classmethod
    def calculate_grade(cls, total_marks: Decimal) -> Tuple[str, Decimal]:
        """
        Calculate grade and grade point from total marks
        
        Args:
            total_marks: Total marks out of 100
            
        Returns:
            Tuple of (grade, grade_point)
        """
        marks = float(total_marks)
        
        for min_mark, max_mark, grade, grade_point in cls.GRADE_CHART:
            if min_mark <= marks <= max_mark:
                return grade, Decimal(str(grade_point))
        
        # Default to fail if outside range
        return 'U', Decimal('0')
    
    @classmethod
    def is_pass(cls, internal_marks: Decimal, external_marks: Decimal, 
                total_marks: Decimal) -> bool:
        """
        Check if student passed based on Periyar University criteria
        
        Args:
            internal_marks: Internal marks (out of 25)
            external_marks: External marks (out of 75)
            total_marks: Total marks (out of 100)
            
        Returns:
            True if passed, False otherwise
        """
        # For PG courses, minimum internal is not strictly enforced as a pass/fail 
        # but the total must be 50 and external must be 37.5 (50% of 75)
        return (
            float(external_marks) >= cls.MIN_EXTERNAL and
            float(total_marks) >= cls.MIN_TOTAL
        )
    
    @classmethod
    def get_exam_status(cls, internal_marks: Decimal, external_marks: Decimal,
                       total_marks: Decimal) -> str:
        """
        Determine exam status (Pass/Fail/Arrear)
        
        Args:
            internal_marks: Internal marks
            external_marks: External marks
            total_marks: Total marks
            
        Returns:
            Exam status string
        """
        if internal_marks == 0 and external_marks == 0:
            return "Absent"
        
        if cls.is_pass(internal_marks, external_marks, total_marks):
            return "Pass"
        else:
            return "Arrear"
    
    @classmethod
    def calculate_credit_points(cls, grade_point: Decimal, credits: int) -> Decimal:
        """
        Calculate credit points (grade_point × credits)
        
        Args:
            grade_point: Grade point (0-10)
            credits: Course credits
            
        Returns:
            Credit points
        """
        return grade_point * Decimal(str(credits))
    
    @classmethod
    def calculate_sgpa(cls, marks_data: list) -> Decimal:
        """
        Calculate SGPA (Semester Grade Point Average)
        SGPA = Σ(Credit Points) / Σ(Credits)
        
        Args:
            marks_data: List of dicts with keys: grade_point, credits, exam_status
            
        Returns:
            SGPA value
            
        Example:
            marks_data = [
                {'grade_point': 8, 'credits': 4, 'exam_status': 'Pass'},
                {'grade_point': 9, 'credits': 3, 'exam_status': 'Pass'},
                {'grade_point': 0, 'credits': 2, 'exam_status': 'Arrear'},
            ]
        """
        if not marks_data:
            return Decimal('0.00')
        
        total_credit_points = Decimal('0')
        total_credits = Decimal('0')
        
        for entry in marks_data:
            # Only include passed subjects in SGPA calculation
            if entry['exam_status'] == 'Pass':
                credit_points = Decimal(str(entry['grade_point'])) * Decimal(str(entry['credits']))
                total_credit_points += credit_points
                total_credits += Decimal(str(entry['credits']))
        
        if total_credits == 0:
            return Decimal('0.00')
        
        sgpa = total_credit_points / total_credits
        return round(sgpa, 2)
    
    @classmethod
    def calculate_cgpa(cls, semester_data: list) -> Decimal:
        """
        Calculate CGPA (Cumulative Grade Point Average)
        CGPA = Σ(All Semester Credit Points) / Σ(All Semester Credits)
        
        Args:
            semester_data: List of dicts with keys: sgpa, credits_earned
            
        Returns:
            CGPA value
            
        Example:
            semester_data = [
                {'sgpa': 8.5, 'credits_earned': 17},
                {'sgpa': 9.0, 'credits_earned': 18},
            ]
        """
        if not semester_data:
            return Decimal('0.00')
        
        total_credit_points = Decimal('0')
        total_credits = Decimal('0')
        
        for entry in semester_data:
            sgpa = Decimal(str(entry['sgpa']))
            credits = Decimal(str(entry['credits_earned']))
            
            total_credit_points += sgpa * credits
            total_credits += credits
        
        if total_credits == 0:
            return Decimal('0.00')
        
        cgpa = total_credit_points / total_credits
        return round(cgpa, 2)
    
    @classmethod
    def get_classification(cls, cgpa: Decimal) -> str:
        """
        Get final classification based on CGPA
        
        Args:
            cgpa: Final CGPA
            
        Returns:
            Classification string
        """
        cgpa_float = float(cgpa)
        
        if cgpa_float >= 9.0:
            return "First Class with Distinction"
        elif cgpa_float >= 7.5:
            return "First Class"
        elif cgpa_float >= 6.0:
            return "Second Class"
        elif cgpa_float >= 5.0:
            return "Third Class"
        else:
            return "Fail"
    
    @classmethod
    def validate_marks(cls, internal_1: Decimal, internal_2: Decimal, 
                       internal_3: Decimal, assignment: Decimal, 
                       seminar: Decimal, attendance: Decimal,
                       external_marks: Decimal) -> Dict:
        """
        Validate all mark components and return any errors
        """
        errors = []
        
        if internal_1 < 0 or internal_1 > 25:
            errors.append("Internal 1 marks must be between 0 and 25")
        if internal_2 < 0 or internal_2 > 25:
            errors.append("Internal 2 marks must be between 0 and 25")
        if internal_3 < 0 or internal_3 > 75:
            errors.append("Model Exam marks must be between 0 and 75")
        if assignment < 0 or assignment > 5:
            errors.append("Assignment marks must be between 0 and 5")
        if seminar < 0 or seminar > 5:
            errors.append("Seminar marks must be between 0 and 5")
        if attendance < 0 or attendance > 5:
            errors.append("Attendance marks must be between 0 and 5")
        
        if external_marks < 0 or external_marks > 75:
            errors.append("External marks must be between 0 and 75")
        
        return {
            'valid': len(errors) == 0,
            'errors': errors
        }
