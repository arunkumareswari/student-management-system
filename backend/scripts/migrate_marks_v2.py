import sqlite3
import os

db_path = 'student_management.db'

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check if columns already exist
        cursor.execute("PRAGMA table_info(student_marks)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'internal_1' not in columns:
            print("Adding internal_1 column...")
            cursor.execute("ALTER TABLE student_marks ADD COLUMN internal_1 DECIMAL(5, 2) DEFAULT 0.00")
            
        if 'internal_2' not in columns:
            print("Adding internal_2 column...")
            cursor.execute("ALTER TABLE student_marks ADD COLUMN internal_2 DECIMAL(5, 2) DEFAULT 0.00")
            
        if 'internal_3' not in columns:
            print("Adding internal_3 column...")
            cursor.execute("ALTER TABLE student_marks ADD COLUMN internal_3 DECIMAL(5, 2) DEFAULT 0.00")
            
        conn.commit()
        print("Database schema updated successfully!")
    except Exception as e:
        print(f"Error updating database: {e}")
    finally:
        conn.close()
else:
    print("Database file not found.")
