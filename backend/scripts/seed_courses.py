"""Script to create sample courses for MCA, MSc Data Science, MSc Computer Science"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal, engine
from app.models.course import Course, CourseTypeEnum

def seed_courses():
    db = SessionLocal()
    try:
        # Check if courses already exist
        existing = db.query(Course).count()
        if existing > 0:
            print(f"Courses already exist ({existing} found). Skipping...")
            return
        
        courses_data = [
            # MCA Semester 1
            {"course_code": "MCA101", "course_name": "Mathematical Foundations of Computer Science", "programme": "MCA", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA102", "course_name": "Programming with Python", "programme": "MCA", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA103", "course_name": "Data Structures", "programme": "MCA", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA104", "course_name": "Database Management Systems", "programme": "MCA", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA105", "course_name": "Python Lab", "programme": "MCA", "semester": "1", "credits": 2, "course_type": CourseTypeEnum.LAB},
            {"course_code": "MCA106", "course_name": "DBMS Lab", "programme": "MCA", "semester": "1", "credits": 2, "course_type": CourseTypeEnum.LAB},
            
            # MCA Semester 2
            {"course_code": "MCA201", "course_name": "Object Oriented Programming with Java", "programme": "MCA", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA202", "course_name": "Operating Systems", "programme": "MCA", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA203", "course_name": "Computer Networks", "programme": "MCA", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA204", "course_name": "Software Engineering", "programme": "MCA", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA205", "course_name": "Java Lab", "programme": "MCA", "semester": "2", "credits": 2, "course_type": CourseTypeEnum.LAB},
            {"course_code": "MCA206", "course_name": "Network Lab", "programme": "MCA", "semester": "2", "credits": 2, "course_type": CourseTypeEnum.LAB},
            
            # MCA Semester 3
            {"course_code": "MCA301", "course_name": "Web Technologies", "programme": "MCA", "semester": "3", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA302", "course_name": "Machine Learning", "programme": "MCA", "semester": "3", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA303", "course_name": "Cloud Computing", "programme": "MCA", "semester": "3", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA304", "course_name": "Cyber Security", "programme": "MCA", "semester": "3", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MCA305", "course_name": "Web Development Lab", "programme": "MCA", "semester": "3", "credits": 2, "course_type": CourseTypeEnum.LAB},
            {"course_code": "MCA306", "course_name": "ML Lab", "programme": "MCA", "semester": "3", "credits": 2, "course_type": CourseTypeEnum.LAB},
            
            # MCA Semester 4
            {"course_code": "MCA401", "course_name": "Project Work", "programme": "MCA", "semester": "4", "credits": 12, "course_type": CourseTypeEnum.PROJECT},
            {"course_code": "MCA402", "course_name": "Internship", "programme": "MCA", "semester": "4", "credits": 4, "course_type": CourseTypeEnum.PROJECT},
            
            # MSc Data Science Semester 1
            {"course_code": "MSDS101", "course_name": "Statistics for Data Science", "programme": "MSc Data Science", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSDS102", "course_name": "Python for Data Science", "programme": "MSc Data Science", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSDS103", "course_name": "Data Wrangling", "programme": "MSc Data Science", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSDS104", "course_name": "Python Lab", "programme": "MSc Data Science", "semester": "1", "credits": 2, "course_type": CourseTypeEnum.LAB},
            
            # MSc Data Science Semester 2
            {"course_code": "MSDS201", "course_name": "Machine Learning", "programme": "MSc Data Science", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSDS202", "course_name": "Deep Learning", "programme": "MSc Data Science", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSDS203", "course_name": "Big Data Analytics", "programme": "MSc Data Science", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSDS204", "course_name": "ML Lab", "programme": "MSc Data Science", "semester": "2", "credits": 2, "course_type": CourseTypeEnum.LAB},
            
            # MSc Computer Science Semester 1
            {"course_code": "MSCS101", "course_name": "Advanced Algorithms", "programme": "MSc Computer Science", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSCS102", "course_name": "Advanced DBMS", "programme": "MSc Computer Science", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSCS103", "course_name": "Compiler Design", "programme": "MSc Computer Science", "semester": "1", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSCS104", "course_name": "Programming Lab", "programme": "MSc Computer Science", "semester": "1", "credits": 2, "course_type": CourseTypeEnum.LAB},
            
            # MSc Computer Science Semester 2
            {"course_code": "MSCS201", "course_name": "Distributed Systems", "programme": "MSc Computer Science", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSCS202", "course_name": "Artificial Intelligence", "programme": "MSc Computer Science", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSCS203", "course_name": "Network Security", "programme": "MSc Computer Science", "semester": "2", "credits": 4, "course_type": CourseTypeEnum.THEORY},
            {"course_code": "MSCS204", "course_name": "AI Lab", "programme": "MSc Computer Science", "semester": "2", "credits": 2, "course_type": CourseTypeEnum.LAB},
        ]
        
        for course_data in courses_data:
            course = Course(**course_data)
            db.add(course)
        
        db.commit()
        print(f"✅ Created {len(courses_data)} courses successfully!")
        
    finally:
        db.close()

if __name__ == "__main__":
    seed_courses()
