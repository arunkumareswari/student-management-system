from pydantic import BaseModel
from typing import List
from decimal import Decimal
from typing import Optional
from datetime import date

class DashboardStats(BaseModel):
    total_students: int
    active_students: int
    graduated_students: int
    hostel_students: int
    day_scholars: int
    
class ProgrammeDistribution(BaseModel):
    programme: str
    count: int

class YearDistribution(BaseModel):
    year: str
    count: int

class TopPerformer(BaseModel):
    student_id: str
    full_name: str
    programme: str
    cgpa: Decimal
    profile_photo_url: Optional[str] = None

class RecentStudent(BaseModel):
    id: int
    student_id: str
    full_name: str
    programme: str
    admission_date: date
    
class DashboardResponse(BaseModel):
    stats: DashboardStats
    programme_distribution: List[ProgrammeDistribution]
    year_distribution: List[YearDistribution]
    top_performers: List[TopPerformer]
    recent_students: List[RecentStudent]
