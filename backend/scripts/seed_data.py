import sys
from pathlib import Path
from datetime import date

sys.path.append(str(Path(__file__).resolve().parents[1]))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.course import Course
from app.utils.qr_generator import generate_qr_hash

def seed_courses():
    """Add sample courses for all programmes"""
    db = SessionLocal()
    
    try:
        courses = [
            # MCA Semester 1
            Course(course_code="MCA101", course_name="Data Structures and Algorithms", 
                   programme="MCA", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MCA102", course_name="Database Management Systems", 
                   programme="MCA", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MCA103", course_name="Computer Networks", 
                   programme="MCA", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MCA104", course_name="Web Technologies", 
                   programme="MCA", semester="1", credits=3, course_type="Theory"),
            Course(course_code="MCA105", course_name="Programming Lab", 
                   programme="MCA", semester="1", credits=2, course_type="Lab"),
            
            # MCA Semester 2
            Course(course_code="MCA201", course_name="Advanced Database Systems", 
                   programme="MCA", semester="2", credits=4, course_type="Theory"),
            Course(course_code="MCA202", course_name="Software Engineering", 
                   programme="MCA", semester="2", credits=4, course_type="Theory"),
            Course(course_code="MCA203", course_name="Operating Systems", 
                   programme="MCA", semester="2", credits=4, course_type="Theory"),
            Course(course_code="MCA204", course_name="Machine Learning", 
                   programme="MCA", semester="2", credits=3, course_type="Theory"),
            Course(course_code="MCA205", course_name="Advanced Programming Lab", 
                   programme="MCA", semester="2", credits=2, course_type="Lab"),
            
            # MSc Data Science Semester 1
            Course(course_code="MSDS101", course_name="Statistical Methods", 
                   programme="MSc Data Science", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MSDS102", course_name="Python for Data Science", 
                   programme="MSc Data Science", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MSDS103", course_name="Database Systems", 
                   programme="MSc Data Science", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MSDS104", course_name="Data Visualization", 
                   programme="MSc Data Science", semester="1", credits=3, course_type="Theory"),
            Course(course_code="MSDS105", course_name="Data Science Lab", 
                   programme="MSc Data Science", semester="1", credits=2, course_type="Lab"),
            
            # MSc Computer Science Semester 1
            Course(course_code="MSCS101", course_name="Advanced Algorithms", 
                   programme="MSc Computer Science", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MSCS102", course_name="Theory of Computation", 
                   programme="MSc Computer Science", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MSCS103", course_name="Computer Architecture", 
                   programme="MSc Computer Science", semester="1", credits=4, course_type="Theory"),
            Course(course_code="MSCS104", course_name="Discrete Mathematics", 
                   programme="MSc Computer Science", semester="1", credits=3, course_type="Theory"),
            Course(course_code="MSCS105", course_name="Programming Lab", 
                   programme="MSc Computer Science", semester="1", credits=2, course_type="Lab"),
        ]
        
        # Check if courses already exist
        existing_count = db.query(Course).count()
        if existing_count > 0:
            print(f"❌ {existing_count} courses already exist!")
            return
        
        db.add_all(courses)
        db.commit()
        print(f"✅ {len(courses)} courses added successfully!")
        
    except Exception as e:
        print(f"❌ Error seeding courses: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_courses()
