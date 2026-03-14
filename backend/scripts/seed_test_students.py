"""Script to seed test student data - 3 batches with 20-25 students per programme"""
import sys
import os
from datetime import datetime, timedelta
import random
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
    """Generate email from name"""
    clean_name = name.lower().replace(" ", ".")
    prog_code = "mca" if programme == ProgrammeEnum.MCA else "msds" if programme == ProgrammeEnum.MSC_DS else "mscs"
    return f"{clean_name}.{prog_code}{batch[:4]}@periyar.edu"

def generate_mobile():
    """Generate random mobile number"""
    return f"9{random.randint(100000000, 999999999)}"

def generate_student_id(programme, batch_year, index):
    """Generate student ID"""
    prog_code = "MCA" if programme == ProgrammeEnum.MCA else "MDS" if programme == ProgrammeEnum.MSC_DS else "MCS"
    return f"{prog_code}{batch_year}{index:03d}"

def seed_students():
    db = SessionLocal()
    try:
        # Check if students already exist
        existing = db.query(Student).count()
        if existing > 10:
            print(f"Students already exist ({existing} found). Skipping...")
            return
        
        # Define batches - Based on current date (Dec 2025)
        # Academic year 2025-2026: 1st year students joined Aug 2025
        batches = [
            {"code": "2025-2027", "year": YearEnum.FIRST, "semester": SemesterEnum.TWO, "status": StatusEnum.ACTIVE},
            {"code": "2024-2026", "year": YearEnum.SECOND, "semester": SemesterEnum.FOUR, "status": StatusEnum.ACTIVE},
            {"code": "2023-2025", "year": YearEnum.SECOND, "semester": SemesterEnum.FOUR, "status": StatusEnum.GRADUATED},
        ]
        
        programmes = [ProgrammeEnum.MCA, ProgrammeEnum.MSC_DS, ProgrammeEnum.MSC_CS]
        
        created_count = 0
        
        for batch in batches:
            for programme in programmes:
                # Random count between 20-25
                student_count = random.randint(20, 25)
                
                # Mix of male and female (60-40 to 70-30 ratio)
                male_count = int(student_count * random.uniform(0.6, 0.7))
                female_count = student_count - male_count
                
                students_data = []
                
                # Create male students
                for i in range(male_count):
                    students_data.append({
                        'gender': GenderEnum.MALE,
                        'name': random.choice(MALE_NAMES)
                    })
                
                # Create female students
                for i in range(female_count):
                    students_data.append({
                        'gender': GenderEnum.FEMALE,
                        'name': random.choice(FEMALE_NAMES)
                    })
                
                # Shuffle to mix male and female
                random.shuffle(students_data)
                
                # Create student records
                for idx, student_data in enumerate(students_data, 1):
                    batch_year = batch['code'][:4]
                    student_id = generate_student_id(programme, batch_year, created_count + idx)
                    qr_hash = generate_qr_hash()  # Generate random QR hash
                    
                    # Random date of birth (22-26 years old)
                    age = random.randint(22, 26)
                    dob = datetime.now() - timedelta(days=age*365 + random.randint(0, 365))
                    
                    # Random admission date based on batch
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
                        current_address=f"{random.randint(1, 500)}, {random.choice(['Anna Nagar', 'T Nagar', 'Velachery', 'Adyar', 'Tambaram'])}, Chennai - {random.randint(600001, 600099)}",
                        permanent_address=f"{random.randint(1, 500)}, {random.choice(['Salem', 'Madurai', 'Trichy', 'Coimbatore', 'Thanjavur'])}, Tamil Nadu - {random.randint(600001, 641999)}",
                        parent_name=f"Mr. {student_data['name'].split()[0]} {random.choice(['Father', 'Guardian'])}",
                        parent_contact=generate_mobile(),
                        programme=programme,
                        department="Computer Science",
                        year_of_study=batch['year'],
                        batch=batch['code'],
                        admission_date=admission_date.date(),
                        current_semester=batch['semester'],
                        cgpa=round(random.uniform(6.5, 9.5), 2) if batch['status'] != StatusEnum.GRADUATED else round(random.uniform(7.0, 9.2), 2),
                        ug_degree=random.choice(['B.Sc Computer Science', 'B.Tech IT', 'BCA', 'B.E CSE']),
                        ug_specialization=random.choice(['Computer Science', 'Information Technology', 'Software']),
                        ug_university=random.choice(['Anna University', 'Madras University', 'Bharathiar University', 'Periyar University']),
                        ug_percentage=round(random.uniform(65.0, 95.0), 2),
                        ug_year_of_passing=admission_year - 1,
                        status=batch['status'],
                        created_by=1
                    )
                    
                    db.add(student)
                
                created_count += student_count
                print(f"✅ Created {student_count} students for {programme.value} - Batch {batch['code']}")
        
        db.commit()
        print(f"\n🎉 Total {created_count} students created successfully!")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    print("🌱 Seeding student data...")
    seed_students()
