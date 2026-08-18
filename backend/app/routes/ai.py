from datetime import datetime
from fastapi import APIRouter, HTTPException
from ..schemas import (
    AIAnalysisRequest, AIAnalysisResponse,
    AdminBriefRequest, AdminBriefResponse,
    ImproveDescriptionRequest, ImproveDescriptionResponse,
    SimilarIssueCheckRequest, SimilarIssueCheckResponse,
    SituationOverviewRequest, SituationOverviewResponse,
    PriorityAssessmentRequest, PriorityAssessmentResponse,
)
from ..services.ai_service import (
    analyze_issue_with_ai,
    generate_admin_brief,
    improve_description_with_ai,
    detect_similar_issues_service,
    generate_situation_overview_with_ai,
    assess_priority_explanation,
)
from ..database import SessionLocal
from .. import models

router = APIRouter(prefix="/api/ai", tags=["Generative AI Operations"])


@router.post("/analyze", response_model=AIAnalysisResponse)
async def analyze_issue(payload: AIAnalysisRequest):
    if not payload.title or not payload.description:
        raise HTTPException(
            status_code=400,
            detail="Title and description are required for AI analysis."
        )
    result = await analyze_issue_with_ai(
        title=payload.title,
        description=payload.description,
        category_hint=payload.category
    )
    # Ensure backward-compat: fill estimated_department from recommended_department
    if "estimated_department" not in result or not result["estimated_department"]:
        result["estimated_department"] = result.get("recommended_department", "Public Works Department")
    return AIAnalysisResponse(**result)


@router.post("/admin-brief", response_model=AdminBriefResponse)
async def get_admin_brief(payload: AdminBriefRequest):
    result = await generate_admin_brief(payload.model_dump())
    result["generated_at"] = datetime.utcnow()
    return AdminBriefResponse(**result)


@router.post("/improve-description", response_model=ImproveDescriptionResponse)
async def improve_description(payload: ImproveDescriptionRequest):
    """
    Takes a short or vague resident description and returns a polished,
    professional civic grievance description.
    """
    if not payload.description or not payload.description.strip():
        raise HTTPException(status_code=400, detail="Description is required.")
    result = await improve_description_with_ai(
        title=payload.title,
        description=payload.description,
        category_hint=payload.category
    )
    return ImproveDescriptionResponse(**result)


@router.post("/check-duplicates", response_model=SimilarIssueCheckResponse)
async def check_similar_issues(payload: SimilarIssueCheckRequest):
    """
    Compares the new issue against recent open issues in the DB.
    Returns the closest matching issue within 500m of the same or similar category.
    """
    db = SessionLocal()
    try:
        # Fetch all non-resolved/rejected issues
        open_issues = db.query(models.Issue).filter(
            ~models.Issue.status.in_(["Resolved", "Rejected"])
        ).all()

        issues_list = [
            {
                "id": i.id,
                "title": i.title,
                "description": i.description,
                "category": i.category,
                "status": i.status,
                "severity": i.severity,
                "location_name": i.location_name,
                "latitude": i.latitude,
                "longitude": i.longitude,
                "created_at": i.created_at,
            }
            for i in open_issues
        ]

        result = detect_similar_issues_service(
            title=payload.title,
            description=payload.description,
            category=payload.category,
            latitude=payload.latitude,
            longitude=payload.longitude,
            existing_issues=issues_list,
        )
        return SimilarIssueCheckResponse(**result)
    finally:
        db.close()


@router.post("/priority-assessment", response_model=PriorityAssessmentResponse)
async def get_priority_assessment(payload: PriorityAssessmentRequest):
    """
    Returns AI-assisted priority reasoning for an issue.
    """
    result = assess_priority_explanation(payload.model_dump())
    return PriorityAssessmentResponse(**result)


@router.post("/dashboard-overview", response_model=SituationOverviewResponse)
async def get_dashboard_overview(payload: SituationOverviewRequest):
    """
    Generates an AI-written municipal situation summary based on real DB statistics.
    Never fabricates counts; always uses the provided payload values.
    """
    result = await generate_situation_overview_with_ai(payload.model_dump())
    return SituationOverviewResponse(**result)
