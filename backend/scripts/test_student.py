from datetime import date
from decimal import Decimal

# Test script to create dummy student
def create_test_student():
    student_data = {
        "student_id": "MCA23001",
        "full_name": "Arunkumar",
        "date_of_birth": date(2000, 5, 15),
        "gender": "Male",
        "blood_group": "B+",
        "hostel_or_dayscholar": "Day Scholar",
        "personal_email": "arun@example.com",
        "mobile_number": "9876543210", 
        "current_address": "123 Main St, Salem",
        "permanent_address": "123 Main St, Salem",
        "parent_name": "Father Name",
        "parent_contact": "9876543211",
        "programme": "MCA",
        "year_of_study": "1st Year",
        "batch": "2023-2025",
        "admission_date": date(2023, 8, 1),
        "current_semester": "1"
    }
    print(student_data)

if __name__ == "__main__":
    create_test_student()
