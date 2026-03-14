---
description: How to run the Student Management System (Backend & Frontend)
---

# Running the Student Management System

Follow these steps to get the project up and running on your local machine.

## 🐍 Backend Setup (FastAPI)

1. **Navigate to the backend directory:**
   ```powershell
   cd backend
   ```

2. **Activate the virtual environment:**
   ```powershell
   ..\.venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```powershell
   pip install -r requirements.txt
   ```

4. **Database Setup:**
   - Ensure your MySQL server is running.
   - The `.env` file should have the correct `DATABASE_URL`. Currently: `mysql+pymysql://root:root@localhost:3306/student_management`
   - Create the database if it doesn't exist: `CREATE DATABASE student_management;`

5. **Run Migrations:**
   ```powershell
   alembic upgrade head
   ```

// turbo
6. **Start the Backend Server:**
   ```powershell
   uvicorn app.main:app --reload
   ```
   The backend will be available at `http://localhost:8000`.

---

## 💻 Frontend Setup (React + Vite)

1. **Navigate to the frontend directory:**
   ```powershell
   cd frontend
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```

// turbo
3. **Start the Frontend Dev Server:**
   ```powershell
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`.

---

## ⚡ Quick Start (Summary)
After the initial setup, you just need to run:
- **Backend:** `uvicorn app.main:app --reload` (inside `backend` folder with venv active)
- **Frontend:** `npm run dev` (inside `frontend` folder)
