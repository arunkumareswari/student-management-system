import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

# Parse DATABASE_URL
# mysql+pymysql://root:root@localhost:3306/student_management
db_url = os.getenv('DATABASE_URL')
if not db_url:
    print("DATABASE_URL not found in .env")
    exit(1)

# Remove the dialect part
clean_url = db_url.replace('mysql+pymysql://', '')
# root:root@localhost:3306/student_management
user_pass, host_port_db = clean_url.split('@')
user, password = user_pass.split(':')
host_port, db_name = host_port_db.split('/')
host, port = host_port.split(':')

try:
    conn = pymysql.connect(
        host=host,
        user=user,
        password=password,
        port=int(port),
        database=db_name
    )
    cursor = conn.cursor()
    
    # Check existing columns
    cursor.execute(f"SHOW COLUMNS FROM student_marks")
    columns = [column[0] for column in cursor.fetchall()]
    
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
    print("MySQL database schema updated successfully!")
    
except Exception as e:
    print(f"Error updating MySQL database: {e}")
finally:
    if 'conn' in locals():
        conn.close()
