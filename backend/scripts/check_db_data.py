import sys
import os

# Ensure the backend directory is in the python path
sys.path.append(os.getcwd())

from app.database import SessionLocal
from app.models.student import Student
from app.models.course import Course

def check_data():
    db = SessionLocal()
    try:
        student_count = db.query(Student).count()
        course_count = db.query(Course).count()
        
        print(f"Students in DB: {student_count}")
        print(f"Courses in DB: {course_count}")
        
        if student_count > 0:
            first_student = db.query(Student).first()
            print(f"Sample Student: {first_student.full_name} ({first_student.student_id})")
            
    except Exception as e:
        print(f"Error checking data: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check_data()
