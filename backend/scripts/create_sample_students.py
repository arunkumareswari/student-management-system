import sys
import os
from datetime import date

# Ensure the backend directory is in the python path
sys.path.append(os.getcwd())

from app.database import SessionLocal
from app.models.student import Student
from app.utils.qr_generator import generate_qr_hash
from app.models.semester import StudentSemester

def create_sample_students():
    db = SessionLocal()
    
    # Check if students already exist to avoid duplicates if run multiple times
    if db.query(Student).count() > 0:
        print("⚠️  Students already exist in database. Skipping sample creation.")
        db.close()
        return

    students = [
        {
            "student_id": "MCA24001", "full_name": "Rajesh Kumar",
            "programme": "MCA", "ug_degree": "B.Tech"
        },
        {
            "student_id": "MSDS24001", "full_name": "Priya Sharma",
            "programme": "MSc Data Science", "ug_degree": "B.Sc CS"
        },
        {
            "student_id": "MSCS24001", "full_name": "Arun Patel",
            "programme": "MSc Computer Science", "ug_degree": "BCA"
        },
        {
            "student_id": "MCA24002", "full_name": "Sneha Reddy",
            "programme": "MCA", "ug_degree": "B.E CSE"
        },
        {
            "student_id": "MSDS24002", "full_name": "Vikram Singh",
            "programme": "MSc Data Science", "ug_degree": "B.Tech IT"
        },
    ]

    count = 0
    for s in students:
        # Check if specific student exists
        if db.query(Student).filter(Student.student_id == s["student_id"]).first():
            continue

        student = Student(
            student_id=s["student_id"],
            full_name=s["full_name"],
            qr_code_hash=generate_qr_hash(),
            date_of_birth=date(2001, 1, 1),
            gender="Male",
            blood_group="O+",
            hostel_or_dayscholar="Hostel",
            personal_email=f"{s['student_id'].lower()}@gmail.com",
            mobile_number="9876543210",
            current_address="Hostel, Salem",
            permanent_address="Home Address",
            parent_name="Parent",
            parent_contact="9876543211",
            programme=s["programme"],
            year_of_study="1st Year",
            batch="2024-2026",
            admission_date=date(2024, 8, 1),
            current_semester="1",
            ug_degree=s["ug_degree"],
            ug_university="Anna University",
            ug_percentage=85.0,
            ug_year_of_passing=2024,
            department="Computer Science", # Added department field
            created_by=1 # Assuming admin id 1 exists
        )
        db.add(student)
        db.commit()
        db.refresh(student)

        # Create initial semester record
        semester = StudentSemester(
            student_id=student.id,
            semester_number=student.current_semester,
            academic_year=f"{student.batch.split('-')[0]}-{int(student.batch.split('-')[0])+1}",
            status="Ongoing"
        )
        db.add(semester)
        db.commit()
        
        count += 1

    print(f"✅ {count} sample students created!")
    db.close()

if __name__ == "__main__":
    create_sample_students()
