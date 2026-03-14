import sys
import os
from urllib.parse import urlparse

# Ensure the backend directory is in the python path
sys.path.append(os.getcwd())

from app.config import settings
import pymysql

def create_database():
    """Create the database if it doesn't exist"""
    db_url = settings.DATABASE_URL
    if not db_url.startswith("mysql"):
        print("Not using MySQL, skipping database creation.")
        return

    # Parse the URL manually or use sqlalchemy utils, but let's keep it simple with string parsing for pymysql
    # Format: mysql+pymysql://user:pass@host:port/dbname
    
    try:
        # Remove sqlite/postgresql prefix if present (though we checked for mysql)
        url_parts = db_url.replace("mysql+pymysql://", "").split("@")
        creds = url_parts[0].split(":")
        server_parts = url_parts[1].split("/")
        
        user = creds[0]
        password = creds[1]
        host_port = server_parts[0].split(":")
        host = host_port[0]
        port = int(host_port[1]) if len(host_port) > 1 else 3306
        db_name = server_parts[1].split("?")[0] # Handle query params if any

        print(f"Connecting to MySQL server at {host}:{port} as {user}...")
        
        connection = pymysql.connect(
            host=host,
            user=user,
            password=password,
            port=port
        )
        
        try:
            with connection.cursor() as cursor:
                cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_name}")
                print(f"✅ Database '{db_name}' created or already exists!")
        finally:
            connection.close()
            
    except Exception as e:
        print(f"❌ Error creating database: {e}")
        print("Please ensure your MySQL server is running and credentials are correct.")

if __name__ == "__main__":
    create_database()
