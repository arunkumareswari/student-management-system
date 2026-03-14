import sys
from pathlib import Path

# Add parent directory to path
sys.path.append(str(Path(__file__).resolve().parents[1]))

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models.admin import Admin
from app.utils.security import get_password_hash

def create_initial_admin():
    """Create initial admin user"""
    db = SessionLocal()
    
    try:
        # Check if admin exists
        existing_admin = db.query(Admin).filter(Admin.username == "admin").first()
        
        if existing_admin:
            print("❌ Admin user already exists!")
            return
        
        # Create admin
        admin = Admin(
            username="admin",
            email="admin@periyaruniversity.ac.in",
            password_hash=get_password_hash("admin123"),
            full_name="System Administrator",
            role="Super Admin",
            is_active=True
        )
        
        db.add(admin)
        db.commit()
        db.refresh(admin)
        
        print("✅ Admin user created successfully!")
        print(f"Username: admin")
        print(f"Password: admin123")
        print(f"⚠️  Please change the password after first login!")
        
    except Exception as e:
        print(f"❌ Error creating admin: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_initial_admin()
