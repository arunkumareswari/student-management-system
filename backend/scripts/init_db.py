import sys
import os

# Ensure the backend directory is in the python path
sys.path.append(os.getcwd())

from app.database import Base, engine
from app.models.admin import Admin
from app.models.student import Student
from app.models.course import Course
from app.models.semester import StudentSemester
from app.models.marks import StudentMarks
# Import other models as needed

def init_db():
    print("Creating database tables...")
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables created successfully!")
    except Exception as e:
        print(f"❌ Error creating tables: {e}")

if __name__ == "__main__":
    init_db()
