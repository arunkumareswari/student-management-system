# 🐍 FastAPI Backend - Student Management System

Complete backend setup for managing student records with QR code integration.

## 🚀 Quick Start

### 1. Create Virtual Environment
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment
Create a `.env` file in the backend directory:
```env
DATABASE_URL=mysql+pymysql://root:your_password@localhost:3306/student_management
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
UPLOAD_DIR=./uploads/profiles
MAX_FILE_SIZE=2097152
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
HOST=0.0.0.0
PORT=8000
```

### 4. Create MySQL Database
```sql
CREATE DATABASE student_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Run Database Migrations
```bash
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

### 6. Start Server
```bash
uvicorn app.main:app --reload
```

Visit: http://localhost:8000/docs for API documentation

## 📁 Project Structure

```
backend/
├── app/
│   ├── models/          # SQLAlchemy models
│   ├── schemas/         # Pydantic schemas
│   ├── api/v1/          # API routes
│   ├── services/        # Business logic
│   └── utils/           # Utilities
├── alembic/             # Database migrations
├── tests/               # Unit tests
└── uploads/             # File storage
```

## 🔑 Key Features

- **Student Management**: Complete CRUD with QR codes
- **Course Management**: Track courses with credits
- **Marks & Grading**: Internal/External marks with SGPA/CGPA
- **Authentication**: JWT-based admin authentication
- **File Upload**: Profile photo management
- **Reports**: Generate student/semester reports

## 📊 Database Models

- **Student**: Personal, contact, and academic information
- **Course**: Course details with marks distribution
- **StudentSemester**: Semester-wise performance tracking
- **StudentMarks**: Individual course marks and grades
- **Admin**: Role-based admin management

## 🛠️ Technologies

- FastAPI 0.109.0
- SQLAlchemy 2.0.25
- MySQL (via PyMySQL)
- JWT Authentication
- QR Code Generation
- Alembic Migrations
