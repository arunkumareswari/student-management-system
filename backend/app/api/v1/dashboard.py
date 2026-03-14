# Dashboard routes
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from ...database import get_db
from ...api.deps import get_current_admin
from ...models.admin import Admin
from ...models.student import Student
from ...schemas.dashboard import DashboardResponse

router = APIRouter(tags=["Dashboard"])

@router.get("/stats", response_model=DashboardResponse)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: Admin = Depends(get_current_admin)
):
    """
    Get comprehensive dashboard statistics.
    """
    # Basic Counters
    total_students = db.query(Student).count()
    active_students = db.query(Student).filter(Student.status == "Active").count()
    graduated_students = db.query(Student).filter(Student.status == "Graduated").count()
    hostel_students = db.query(Student).filter(Student.hostel_or_dayscholar == "Hostel").count()
    day_scholar_students = db.query(Student).filter(Student.hostel_or_dayscholar == "Day Scholar").count()
    
    # Programme Distribution
    prog_dist = db.query(
        Student.programme, func.count(Student.id).label("count")
    ).group_by(Student.programme).all()
    
    programme_distribution = [
        {"programme": p.programme, "count": p.count} for p in prog_dist
    ]
    
    # Year Distribution
    year_dist = db.query(
        Student.year_of_study, func.count(Student.id).label("count")
    ).filter(Student.status == "Active").group_by(Student.year_of_study).all()
    
    year_distribution = [
        {"year": y.year_of_study, "count": y.count} for y in year_dist
    ]
    
    # Top Performers (Top 5 by CGPA)
    top_performers_query = db.query(Student).filter(
        Student.cgpa > 0
    ).order_by(desc(Student.cgpa)).limit(5).all()
    
    top_performers = [
        {
            "student_id": s.student_id,
            "full_name": s.full_name,
            "programme": s.programme,
            "cgpa": s.cgpa,
            "profile_photo_url": s.profile_photo_url
        }
        for s in top_performers_query
    ]
    
    # Recent Admissions
    recent_students_query = db.query(Student).order_by(
        desc(Student.admission_date), desc(Student.id)
    ).limit(5).all()
    
    recent_students = [
        {
            "id": s.id,
            "student_id": s.student_id,
            "full_name": s.full_name,
            "programme": s.programme,
            "admission_date": s.admission_date
        }
        for s in recent_students_query
    ]
    
    return {
        "stats": {
            "total_students": total_students,
            "active_students": active_students,
            "graduated_students": graduated_students,
            "hostel_students": hostel_students,
            "day_scholars": day_scholar_students
        },
        "programme_distribution": programme_distribution,
        "year_distribution": year_distribution,
        "top_performers": top_performers,
        "recent_students": recent_students
    }
