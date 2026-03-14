"""Script to reseed student data with specified batches and 3 programmes"""
import sys
import os
from datetime import datetime, timedelta
import random

# Add project root to sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models.student import Student, GenderEnum, HostelStatusEnum, ProgrammeEnum, YearEnum, SemesterEnum, StatusEnum
from app.utils.qr_generator import generate_qr_hash

# Sample names
MALE_NAMES = [
    "Arun Kumar", "Vijay Prakash", "Karthik Raja", "Rajesh Kumar", "Suresh Babu",
    "Dinesh Kumar", "Praveen Kumar", "Manoj Kumar", "Venkat Raman", "Ashwin Kumar",
    "Sathish Kumar", "Naveen Kumar", "Ramesh Babu", "Ganesh Kumar", "Kishore Kumar",
    "Balaji Rajan", "Surya Prakash", "Arjun Dev", "Krishna Kumar", "Mahesh Babu",
    "Senthil Kumar", "Vijayan Nair", "Akash Raj", "Deepak Kumar", "Harish Raj"
]

FEMALE_NAMES = [
    "Priya Sharma", "Divya Krishna", "Sneha Reddy", "Anjali Menon", "Kavya Nair",
    "Meera Krishnan", "Lakshmi Devi", "Pooja Rani", "Swathi Kumar", "Nithya Lakshmi",
    "Harini Raj", "Varsha Kumari", "Keerthi Suresh", "Mounika Reddy", "Pavithra Devi",
    "Dharani Kumar", "Nandhini Raj", "Krithika Menon", "Swetha Kumari", "Bhavana Devi",
    "Janani Lakshmi", "Mythili Raj", "Radhika Menon", "Soundarya Devi", "Vaishnavi Kumar"
]

def generate_email(name, batch, programme):
    clean_name = name.lower().replace(" ", ".")
    prog_code = "mca" if programme == ProgrammeEnum.MCA else "msds" if programme == ProgrammeEnum.MSC_DS else "mscs"
    return f"{clean_name}.{prog_code}{batch[:4]}@periyar.edu"

def generate_mobile():
    return f"9{random.randint(100000000, 999999999)}"

def generate_student_id(programme, batch_year, index):
    prog_code = "MCA" if programme == ProgrammeEnum.MCA else "MDS" if programme == ProgrammeEnum.MSC_DS else "MCS"
    return f"{prog_code}{batch_year}{index:03d}"

def seed_students():
    db = SessionLocal()
    try:
        # 1. Clear existing students
        print("🗑️ Clearing existing students...")
        db.query(Student).delete()
        db.commit()
        
        # 2. Define batches
        # 2022-2024: Graduated
        # 2023-2025: Graduated (or Final Year depending on current date, but user said "add", assuming graduation cycle)
        # 2024-2026: 2nd Year (Active)
        # 2025-2027: 1st Year (Active)
        
        batches = [
            {"code": "2025-2027", "year": YearEnum.FIRST, "semester": SemesterEnum.TWO, "status": StatusEnum.ACTIVE},
            {"code": "2024-2026", "year": YearEnum.SECOND, "semester": SemesterEnum.FOUR, "status": StatusEnum.ACTIVE},
            {"code": "2023-2025", "year": YearEnum.SECOND, "semester": SemesterEnum.FOUR, "status": StatusEnum.GRADUATED},
            {"code": "2022-2024", "year": YearEnum.SECOND, "semester": SemesterEnum.FOUR, "status": StatusEnum.GRADUATED},
        ]
        
        programmes = [ProgrammeEnum.MCA, ProgrammeEnum.MSC_DS, ProgrammeEnum.MSC_CS]
        created_count = 0
        
        for batch in batches:
            for programme in programmes:
                # Random count between 15-20 for a healthy dataset
                student_count = random.randint(15, 20)
                
                male_count = int(student_count * random.uniform(0.5, 0.7))
                female_count = student_count - male_count
                
                students_data = []
                for i in range(male_count):
                    students_data.append({'gender': GenderEnum.MALE, 'name': random.choice(MALE_NAMES)})
                for i in range(female_count):
                    students_data.append({'gender': GenderEnum.FEMALE, 'name': random.choice(FEMALE_NAMES)})
                
                random.shuffle(students_data)
                
                for idx, student_data in enumerate(students_data, 1):
                    batch_year = batch['code'][:4]
                    unique_idx = created_count + idx
                    student_id = generate_student_id(programme, batch_year, unique_idx)
                    qr_hash = generate_qr_hash()
                    
                    age = random.randint(21, 26)
                    dob = datetime.now() - timedelta(days=age*365 + random.randint(0, 365))
                    
                    admission_year = int(batch_year)
                    admission_date = datetime(admission_year, 8, random.randint(1, 15))
                    
                    student = Student(
                        student_id=student_id,
                        qr_code_hash=qr_hash,
                        full_name=student_data['name'],
                        date_of_birth=dob.date(),
                        gender=student_data['gender'],
                        blood_group=random.choice(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']),
                        hostel_or_dayscholar=random.choice([HostelStatusEnum.HOSTEL, HostelStatusEnum.DAY_SCHOLAR]),
                        personal_email=generate_email(student_data['name'], batch_year, programme),
                        university_email=generate_email(student_data['name'], batch_year, programme).replace('@periyar.edu', '@stu.periyar.edu'),
                        mobile_number=generate_mobile(),
                        alternate_number=generate_mobile(),
                        current_address="Sample Address, Tamil Nadu",
                        permanent_address="Permanent Address, Tamil Nadu",
                        parent_name=f"Mr. {student_data['name'].split()[0]} Parent",
                        parent_contact=generate_mobile(),
                        programme=programme,
                        department="Computer Science",
                        year_of_study=batch['year'],
                        batch=batch['code'],
                        admission_date=admission_date.date(),
                        current_semester=batch['semester'],
                        cgpa=round(random.uniform(7.0, 9.5), 2),
                        status=batch['status'],
                        created_by=1
                    )
                    db.add(student)
                
                created_count += student_count
                print(f"✅ Batch {batch['code']} - {programme.value}: {student_count} students")
        
        db.commit()
        print(f"\n🎉 Total {created_count} students reseeded!")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    print("🌱 Reseeding database...")
    seed_students()
