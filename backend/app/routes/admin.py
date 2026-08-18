from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from ..database import get_db
from ..models import Issue, IssueUpdate, AdminNote, Notification
from ..schemas import (
    IssueResponse,
    IssueStatusUpdate,
    IssuePriorityUpdate,
    AdminNoteCreate,
    AdminNoteResponse,
    AdminDashboardStats
)
from ..seed_data import seed_database

router = APIRouter(prefix="/api/admin", tags=["Admin Operations"])

@router.get("/dashboard", response_model=AdminDashboardStats)
def get_admin_dashboard(db: Session = Depends(get_db)):
    total_reports = db.query(Issue).count()
    new_reports = db.query(Issue).filter(Issue.status == "Submitted").count()
    under_review = db.query(Issue).filter(Issue.status == "Under Review").count()
    in_progress = db.query(Issue).filter(Issue.status.in_(["Assigned", "In Progress"])).count()
    resolved = db.query(Issue).filter(Issue.status == "Resolved").count()
    rejected = db.query(Issue).filter(Issue.status == "Rejected").count()
    high_priority_count = db.query(Issue).filter(Issue.severity.in_(["High", "Critical"])).count()

    # Category counts
    cat_query = db.query(Issue.category, func.count(Issue.id)).group_by(Issue.category).all()
    category_counts = {cat: count for cat, count in cat_query}

    # Status counts
    stat_query = db.query(Issue.status, func.count(Issue.id)).group_by(Issue.status).all()
    status_counts = {stat: count for stat, count in stat_query}

    # Severity counts
    sev_query = db.query(Issue.severity, func.count(Issue.id)).group_by(Issue.severity).all()
    severity_counts = {sev: count for sev, count in sev_query}

    recent_issues = db.query(Issue).order_by(desc(Issue.created_at)).limit(8).all()

    return AdminDashboardStats(
        total_reports=total_reports,
        new_reports=new_reports,
        under_review=under_review,
        in_progress=in_progress,
        resolved=resolved,
        rejected=rejected,
        high_priority_count=high_priority_count,
        category_counts=category_counts,
        status_counts=status_counts,
        severity_counts=severity_counts,
        recent_issues=[IssueResponse.model_validate(i) for i in recent_issues]
    )

@router.get("/priority-queue")
def get_priority_queue(db: Session = Depends(get_db)):
    issues = db.query(Issue).filter(Issue.status.notin_(["Resolved", "Rejected"])).all()
    now = datetime.utcnow()

    scored_issues = []
    for issue in issues:
        # Base severity score
        base_scores = {"Critical": 100, "High": 75, "Medium": 50, "Low": 25}
        base = base_scores.get(issue.severity, 50)

        # Priority override weight
        prio_scores = {"Critical": 20, "High": 10, "Medium": 0, "Low": -10}
        prio_adj = prio_scores.get(issue.priority, 0)

        # Category hazard weight
        cat_hazard = 10 if issue.category in ["Water Leakage", "Road Damage", "Drainage", "Fallen Tree"] else 0

        # Age score (hours waiting)
        hours_old = (now - issue.created_at).total_seconds() / 3600.0
        age_score = min(20.0, (hours_old / 24.0) * 4.0)

        total_score = round(base + prio_adj + cat_hazard + age_score, 1)

        scored_issues.append({
            "issue": IssueResponse.model_validate(issue),
            "priority_score": total_score,
            "ai_reasoning": issue.ai_priority_reason or "Calculated based on hazard exposure and resident footfall.",
            "recommended_department": issue.ai_department or "Public Works",
            "hours_pending": round(hours_old, 1)
        })

    # Sort descending by priority score
    scored_issues.sort(key=lambda x: x["priority_score"], reverse=True)
    return scored_issues

@router.put("/issues/{issue_id}/status", response_model=IssueResponse)
def update_issue_status(issue_id: str, payload: IssueStatusUpdate, db: Session = Depends(get_db)):
    issue = db.query(Issue).filter(Issue.id == issue_id.upper()).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    old_status = issue.status
    new_status = payload.status
    issue.status = new_status
    issue.updated_at = datetime.utcnow()

    # Create timeline update entry
    status_note = payload.note or f"Status transitioned from {old_status} to {new_status}."
    update_log = IssueUpdate(
        issue_id=issue.id,
        old_status=old_status,
        new_status=new_status,
        note=status_note,
        updated_by=payload.updated_by or "Civic Administrator",
        created_at=datetime.utcnow()
    )
    db.add(update_log)

    # Dispatch resident in-app notification
    notification_msg = f"Your report {issue.id} ({issue.title}) is now '{new_status}'."
    if payload.note:
        notification_msg += f" Note: {payload.note}"

    notification = Notification(
        user_id=issue.reporter_id,
        user_email=issue.reporter_email or "resident@civicfix.demo",
        issue_id=issue.id,
        title=f"Status Update: {new_status}",
        message=notification_msg,
        is_read=False,
        created_at=datetime.utcnow()
    )
    db.add(notification)

    db.commit()
    db.refresh(issue)
    return issue

@router.put("/issues/{issue_id}/priority", response_model=IssueResponse)
def update_issue_priority(issue_id: str, payload: IssuePriorityUpdate, db: Session = Depends(get_db)):
    issue = db.query(Issue).filter(Issue.id == issue_id.upper()).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    if payload.priority:
        issue.priority = payload.priority
    if payload.severity:
        issue.severity = payload.severity
    if payload.department:
        issue.ai_department = payload.department

    issue.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(issue)
    return issue

@router.post("/issues/{issue_id}/notes", response_model=AdminNoteResponse)
def add_admin_note(issue_id: str, payload: AdminNoteCreate, db: Session = Depends(get_db)):
    issue = db.query(Issue).filter(Issue.id == issue_id.upper()).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")

    note = AdminNote(
        issue_id=issue.id,
        note=payload.note,
        author=payload.author or "Admin",
        created_at=datetime.utcnow()
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note

@router.post("/seed")
def seed_demo_data(force: bool = True, db: Session = Depends(get_db)):
    result = seed_database(db, force=force)
    return result
