import os
import uuid
import shutil
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc, or_
from ..database import get_db
from ..models import Issue, IssueUpdate, AdminNote, Notification, User
from ..schemas import IssueCreate, IssueResponse, IssueMapPoint, NotificationResponse

router = APIRouter(prefix="/api", tags=["Issues"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

CATEGORIES = [
    "Pothole",
    "Garbage",
    "Streetlight",
    "Water Leakage",
    "Drainage",
    "Road Damage",
    "Fallen Tree",
    "Other"
]

def generate_next_issue_id(db: Session) -> str:
    issues = db.query(Issue.id).all()
    max_num = 1000
    for (iss_id,) in issues:
        if iss_id.startswith("CF-"):
            try:
                num = int(iss_id.replace("CF-", ""))
                if num > max_num:
                    max_num = num
            except ValueError:
                pass
    return f"CF-{max_num + 1}"

@router.get("/categories")
def get_categories():
    return CATEGORIES

@router.get("/issues", response_model=List[IssueResponse])
def get_issues(
    category: Optional[str] = None,
    status: Optional[str] = None,
    severity: Optional[str] = None,
    reporter_email: Optional[str] = None,
    search: Optional[str] = None,
    sort: Optional[str] = "newest",  # newest, oldest, priority
    db: Session = Depends(get_db)
):
    query = db.query(Issue)

    if category and category != "All":
        query = query.filter(Issue.category == category)
    if status and status != "All":
        query = query.filter(Issue.status == status)
    if severity and severity != "All":
        query = query.filter(Issue.severity == severity)
    if reporter_email:
        query = query.filter(Issue.reporter_email == reporter_email.lower())
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            or_(
                Issue.id.ilike(search_fmt),
                Issue.title.ilike(search_fmt),
                Issue.location_name.ilike(search_fmt),
                Issue.description.ilike(search_fmt)
            )
        )

    # Sorting
    if sort == "oldest":
        query = query.order_by(asc(Issue.created_at))
    elif sort == "priority":
        # Custom ordering by priority
        query = query.order_by(
            desc(Issue.severity == "Critical"),
            desc(Issue.severity == "High"),
            desc(Issue.severity == "Medium"),
            desc(Issue.created_at)
        )
    else:  # newest
        query = query.order_by(desc(Issue.created_at))

    return query.all()

@router.get("/issues/map", response_model=List[IssueMapPoint])
def get_issues_for_map(
    category: Optional[str] = None,
    status: Optional[str] = None,
    severity: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Issue)
    if category and category != "All":
        query = query.filter(Issue.category == category)
    if status and status != "All":
        query = query.filter(Issue.status == status)
    if severity and severity != "All":
        query = query.filter(Issue.severity == severity)
    return query.all()

@router.get("/issues/{issue_id}", response_model=IssueResponse)
def get_issue_by_id(issue_id: str, db: Session = Depends(get_db)):
    issue = db.query(Issue).filter(Issue.id == issue_id.upper()).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Civic issue report not found.")
    return issue

@router.post("/issues", response_model=IssueResponse, status_code=status.HTTP_201_CREATED)
def create_issue(data: IssueCreate, db: Session = Depends(get_db)):
    new_id = generate_next_issue_id(db)

    # Check reporter user
    user = None
    if data.reporter_email:
        user = db.query(User).filter(User.email == data.reporter_email.lower()).first()

    issue = Issue(
        id=new_id,
        title=data.title,
        description=data.description,
        category=data.category,
        severity=data.severity or "Medium",
        priority=data.priority or data.severity or "Medium",
        status="Submitted",
        latitude=data.latitude,
        longitude=data.longitude,
        location_name=data.location_name,
        landmark=data.landmark,
        image_path=data.image_path,
        reporter_id=user.id if user else None,
        reporter_email=data.reporter_email.lower() if data.reporter_email else "resident@civicfix.demo",
        ai_summary=data.ai_summary,
        ai_priority_reason=data.ai_priority_reason,
        ai_suggested_action=data.ai_suggested_action,
        ai_department=data.ai_department or "Public Works Department",
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(issue)
    db.commit()

    # Create initial timeline log
    initial_update = IssueUpdate(
        issue_id=new_id,
        old_status=None,
        new_status="Submitted",
        note="Grievance report submitted by resident with GPS location.",
        updated_by="Resident",
        created_at=datetime.utcnow()
    )
    db.add(initial_update)

    # Create notification for resident
    notification = Notification(
        user_id=user.id if user else None,
        user_email=issue.reporter_email,
        issue_id=new_id,
        title="Report Submitted Successfully",
        message=f"Your civic grievance {new_id} ({issue.title}) has been registered and is queued for AI-assisted review.",
        is_read=False,
        created_at=datetime.utcnow()
    )
    db.add(notification)
    db.commit()
    db.refresh(issue)

    return issue

@router.post("/issues/upload")
async def upload_issue_image(file: UploadFile = File(...)):
    # Validate extension
    allowed_exts = {".jpg", ".jpeg", ".png", ".webp", ".svg"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=400,
            detail="Invalid image format. Please upload JPG, JPEG, PNG, WEBP, or SVG files only."
        )

    # Read and validate size (<5MB)
    contents = await file.read()
    max_size = 5 * 1024 * 1024  # 5 MB
    if len(contents) > max_size:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds maximum 5 MB limit."
        )

    filename = f"{uuid.uuid4().hex[:12]}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    with open(file_path, "wb") as f:
        f.write(contents)

    return {
        "url": f"/uploads/{filename}",
        "filename": filename,
        "size": len(contents)
    }

# User Notifications
@router.get("/notifications", response_model=List[NotificationResponse])
def get_user_notifications(email: str = "resident@civicfix.demo", db: Session = Depends(get_db)):
    return (
        db.query(Notification)
        .filter(Notification.user_email == email.lower())
        .order_by(desc(Notification.created_at))
        .limit(20)
        .all()
    )

@router.put("/notifications/{notification_id}/read")
def mark_notification_read(notification_id: int, db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.id == notification_id).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    n.is_read = True
    db.commit()
    return {"status": "success", "id": notification_id}

@router.put("/notifications/read-all")
def mark_all_notifications_read(email: str = "resident@civicfix.demo", db: Session = Depends(get_db)):
    db.query(Notification).filter(Notification.user_email == email.lower()).update({"is_read": True})
    db.commit()
    return {"status": "success"}
