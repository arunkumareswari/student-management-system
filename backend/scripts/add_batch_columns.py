"""
Migration script to add batch and is_archived columns to courses table
"""
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine
from sqlalchemy import text

def run_migration():
    print("Starting migration: Adding batch and is_archived columns to courses table...")
    
    with engine.connect() as conn:
        try:
            # Start transaction
            trans = conn.begin()
            
            # Add batch column (nullable first)
            print("Adding batch column...")
            conn.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS batch VARCHAR(20)"))
            
            # Add is_archived column
            print("Adding is_archived column...")
            conn.execute(text("ALTER TABLE courses ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT FALSE"))
            
            # Update existing courses with default batch
            print("Updating existing courses with default batch '2024-2026'...")
            conn.execute(text("UPDATE courses SET batch = '2024-2026' WHERE batch IS NULL"))
            
            # Make batch column NOT NULL
            print("Making batch column NOT NULL...")
            conn.execute(text("ALTER TABLE courses ALTER COLUMN batch SET NOT NULL"))
            
            # Add indexes
            print("Adding indexes...")
            conn.execute(text("CREATE INDEX IF NOT EXISTS idx_courses_batch ON courses(batch)"))
            conn.execute(text("CREATE INDEX IF NOT EXISTS idx_courses_is_archived ON courses(is_archived)"))
            
            # Commit transaction
            trans.commit()
            
            print("✅ Migration completed successfully!")
            
            # Verify changes
            result = conn.execute(text("""
                SELECT column_name, data_type, is_nullable 
                FROM information_schema.columns 
                WHERE table_name = 'courses' 
                AND column_name IN ('batch', 'is_archived')
            """))
            
            print("\nVerification:")
            for row in result:
                print(f"  - {row[0]}: {row[1]} (nullable: {row[2]})")
                
        except Exception as e:
            trans.rollback()
            print(f"❌ Migration failed: {e}")
            raise

if __name__ == "__main__":
    run_migration()
