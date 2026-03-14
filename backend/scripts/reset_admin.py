"""
Delete and recreate admin user to fix bcrypt password issue
"""
from app.database import get_db
from app.models.admin import Admin
from app.utils.security import get_password_hash

def reset_admin():
    db = next(get_db())
    
    try:
        # Delete existing admin
        admin = db.query(Admin).filter(Admin.username == "admin").first()
        if admin:
            db.delete(admin)
            db.commit()
            print("✅ Deleted existing admin user")
        
        # Create new admin with proper password
        new_admin = Admin(
            username="admin",
            email="admin@periyaruniversity.ac.in",
            full_name="System Administrator",
            password_hash=get_password_hash("admin123"),  # This will properly hash with bcrypt
            role="admin",
            is_active=True
        )
        
        db.add(new_admin)
        db.commit()
        print("✅ Created new admin user successfully!")
        print(f"Username: admin")
        print(f"Password: admin123")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    reset_admin()
