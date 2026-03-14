"""Delete all students and reseed with correct batches"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models.student import Student

db = SessionLocal()
try:
    # Delete all students
    count = db.query(Student).count()
    print(f"Deleting {count} students...")
    db.query(Student).delete()
    db.commit()
    print("✅ All students deleted!")
finally:
    db.close()
