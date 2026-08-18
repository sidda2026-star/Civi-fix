from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# Auth schemas
class UserLoginRequest(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

class LoginResponse(BaseModel):
    token: str
    user: UserResponse

# Issue update / timeline schema
class IssueUpdateResponse(BaseModel):
    id: int
    issue_id: str
    old_status: Optional[str] = None
    new_status: str
    note: Optional[str] = None
    updated_by: str
    created_at: datetime

    class Config:
        from_attributes = True

# Admin Note schema
class AdminNoteCreate(BaseModel):
    note: str
    author: Optional[str] = "Admin"

class AdminNoteResponse(BaseModel):
    id: int
    issue_id: str
    note: str
    author: str
    created_at: datetime

    class Config:
        from_attributes = True

# AI Schemas
class AIAnalysisRequest(BaseModel):
    title: str
    description: str
    category: Optional[str] = None
    image_url: Optional[str] = None

class AIAnalysisResponse(BaseModel):
    category: str
    severity: str
    summary: str
    priority_reason: str
    suggested_action: str
    recommended_department: str
    estimated_department: Optional[str] = None
    is_ai_fallback: bool = False
    ai_model: Optional[str] = "Groq LLaMA 3.3"

class ImproveDescriptionRequest(BaseModel):
    title: str
    description: str
    category: Optional[str] = None

class ImproveDescriptionResponse(BaseModel):
    original_description: str
    improved_description: str
    key_improvements: List[str] = []
    is_ai_fallback: bool = False

class AdminBriefRequest(BaseModel):
    issue_id: str
    title: str
    description: str
    category: str
    severity: str
    location_name: str
    status: str

class AdminBriefResponse(BaseModel):
    issue_id: str
    issue_summary: str
    impact: str
    priority: str
    priority_reason: str
    recommended_action: str
    recommended_department: str
    suggested_next_step: str
    urgency_score: int
    generated_at: datetime = Field(default_factory=datetime.utcnow)
    is_ai_fallback: bool = False

class PriorityAssessmentRequest(BaseModel):
    issue_id: str
    title: str
    description: str
    category: str
    severity: str
    location_name: str
    hours_pending: Optional[float] = 0.0

class PriorityAssessmentResponse(BaseModel):
    priority_level: str
    priority_score: int
    reasons: List[str]
    explanation: str
    is_ai_fallback: bool = False

class SimilarIssueCheckRequest(BaseModel):
    title: str
    description: str
    category: str
    latitude: float
    longitude: float

class SimilarIssueCheckResponse(BaseModel):
    has_similar: bool
    similar_issue: Optional[Dict[str, Any]] = None
    distance_meters: Optional[float] = None
    explanation: Optional[str] = None

class SituationOverviewRequest(BaseModel):
    total_reports: int
    new_reports: int
    in_progress: int
    resolved: int
    high_priority_count: int
    category_counts: Dict[str, int]
    status_counts: Dict[str, int]

class SituationOverviewResponse(BaseModel):
    headline: str
    summary_bullets: List[str]
    executive_takeaway: str
    ai_generated_at: datetime = Field(default_factory=datetime.utcnow)
    is_ai_fallback: bool = False

# Issue Schemas
class IssueCreate(BaseModel):
    title: str
    description: str
    category: str
    severity: Optional[str] = "Medium"
    priority: Optional[str] = "Medium"
    latitude: float
    longitude: float
    location_name: str
    landmark: Optional[str] = None
    image_path: Optional[str] = None
    reporter_email: Optional[str] = "resident@civicfix.demo"
    ai_summary: Optional[str] = None
    ai_priority_reason: Optional[str] = None
    ai_suggested_action: Optional[str] = None
    ai_department: Optional[str] = None

class IssueStatusUpdate(BaseModel):
    status: str
    note: Optional[str] = None
    updated_by: Optional[str] = "Admin"

class IssuePriorityUpdate(BaseModel):
    priority: str
    severity: Optional[str] = None
    department: Optional[str] = None

class IssueResponse(BaseModel):
    id: str
    title: str
    description: str
    category: str
    severity: str
    priority: str
    status: str
    latitude: float
    longitude: float
    location_name: str
    landmark: Optional[str] = None
    image_path: Optional[str] = None
    reporter_id: Optional[int] = None
    reporter_email: Optional[str] = None
    ai_summary: Optional[str] = None
    ai_priority_reason: Optional[str] = None
    ai_suggested_action: Optional[str] = None
    ai_department: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    updates: List[IssueUpdateResponse] = []
    admin_notes: List[AdminNoteResponse] = []

    class Config:
        from_attributes = True

class IssueMapPoint(BaseModel):
    id: str
    title: str
    category: str
    severity: str
    status: str
    latitude: float
    longitude: float
    location_name: str
    image_path: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Dashboard Stats Schema
class AdminDashboardStats(BaseModel):
    total_reports: int
    new_reports: int
    under_review: int
    in_progress: int
    resolved: int
    rejected: int
    high_priority_count: int
    category_counts: dict
    status_counts: dict
    severity_counts: dict
    recent_issues: List[IssueResponse]

# Notification Schema
class NotificationResponse(BaseModel):
    id: int
    user_email: str
    issue_id: Optional[str] = None
    title: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True
