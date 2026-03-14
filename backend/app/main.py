from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.api.v1 import auth, students, courses, semesters, marks, qr, dashboard
import os

# Create uploads directory if not exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

# Initialize FastAPI app
app = FastAPI(
    title="Student Management System API",
    description="API for managing student records with QR code integration",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for profile photos
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include routers
# Include routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])
app.include_router(students.router, prefix="/api/v1/students", tags=["Students"])
app.include_router(courses.router, prefix="/api/v1/courses", tags=["Courses"])
app.include_router(semesters.router, prefix="/api/v1/semesters", tags=["Semesters"])
app.include_router(marks.router, prefix="/api/v1/marks", tags=["Marks"])
app.include_router(qr.router, prefix="/api/v1/qr", tags=["QR"])
app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["Dashboard"])


# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Student Management System API",
        "version": "1.0.0",
        "docs": "/docs"
    }

# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy"}
