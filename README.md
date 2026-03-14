# 🎓 Student Management System (SMS) with OBE Integration

A comprehensive, modern Student Management System built with **FastAPI** and **React**. This system integrates **Outcome-Based Education (OBE)** assessment matrices, **QR Code** identification, and a professional academic dashboard.

## 🌟 Key Features

- **Master OBE Dashboard**: Integrated academic performance & outcome analysis with radar charts for K1-K5 level attainment.
- **QR Code Integration**: Student identification and profile access via generated QR codes.
- **Academic Management**: 
  - Student Registration & Lifecycle tracking.
  - Course Management with credit tracking.
  - Internal/External Marks entry and automated SGPA/CGPA calculations.
- **Security**: JWT-based authentication with role-based access.
- **Reporting**: Automated grade sheet views and semester performance matrices.
- **Premium UI**: Clean, responsive interface with customized university branding (CS Academic).

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **Database**: MySQL / SQLAlchemy ORM
- **Migrations**: Alembic
- **Auth**: JWT (JSON Web Tokens)
- **Identification**: QR Code Generation

### Frontend
- **Framework**: React 19 (Vite)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **State Management**: Zustand
- **Charts**: Recharts (OBE Radar Charts)
- **Icons**: Lucide-React

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```
- Create a `.env` file based on `.env.example`.
- Run migrations: `alembic upgrade head`.
- Start server: `uvicorn app.main:app --reload`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
- The frontend will be available at `http://localhost:5173`.

## 📁 Project Structure

```
student-management/
├── backend/            # FastAPI Application
│   ├── app/            # Core logic (models, schemas, api)
│   ├── alembic/        # DB Migrations
│   └── uploads/        # Student profile photos
├── frontend/           # React Application (Vite)
│   ├── src/
│   │   ├── components/ # Reusable UI components
│   │   ├── pages/      # View components (Dashboard, Students, etc.)
│   │   └── services/   # API integration layer
└── README.md           # Project documentation
```

## 📝 Configuration

Ensure your `.env` files (in `backend/` and `frontend/`) are correctly configured with:
- `DATABASE_URL` for MySQL connection.
- `SECRET_KEY` for authentication.
- `VITE_API_URL` for frontend-backend communication.

---
*Built for modern academic excellence.*
