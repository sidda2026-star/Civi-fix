from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password = Column(String(200), nullable=False)
    role = Column(String(50), default="resident", nullable=False)  # "resident" or "admin"
    created_at = Column(DateTime, default=datetime.utcnow)

class Issue(Base):
    __tablename__ = "issues"

    id = Column(String(50), primary_key=True, index=True)  # e.g., "CF-1001"
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False, index=True)  # Pothole, Garbage, Streetlight, Water Leakage, Drainage, Road Damage, Fallen Tree, Other
    severity = Column(String(50), default="Medium", index=True)  # Low, Medium, High, Critical
    priority = Column(String(50), default="Medium", index=True)  # Low, Medium, High, Critical
    status = Column(String(50), default="Submitted", index=True)  # Submitted, Under Review, Assigned, In Progress, Resolved, Rejected
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    location_name = Column(String(255), nullable=False)
    landmark = Column(String(255), nullable=True)
    image_path = Column(String(500), nullable=True)
    reporter_id = Column(Integer, nullable=True)
    reporter_email = Column(String(150), nullable=True, index=True)
    ai_summary = Column(Text, nullable=True)
    ai_priority_reason = Column(Text, nullable=True)
    ai_suggested_action = Column(Text, nullable=True)
    ai_department = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    updates = relationship("IssueUpdate", back_populates="issue", cascade="all, delete-orphan", order_by="desc(IssueUpdate.created_at)")
    admin_notes = relationship("AdminNote", back_populates="issue", cascade="all, delete-orphan", order_by="desc(AdminNote.created_at)")

class IssueUpdate(Base):
    __tablename__ = "issue_updates"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    issue_id = Column(String(50), ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True)
    old_status = Column(String(50), nullable=True)
    new_status = Column(String(50), nullable=False)
    note = Column(Text, nullable=True)
    updated_by = Column(String(100), default="System Admin")
    created_at = Column(DateTime, default=datetime.utcnow)

    issue = relationship("Issue", back_populates="updates")

class AdminNote(Base):
    __tablename__ = "admin_notes"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    issue_id = Column(String(50), ForeignKey("issues.id", ondelete="CASCADE"), nullable=False, index=True)
    note = Column(Text, nullable=False)
    author = Column(String(100), default="Admin")
    created_at = Column(DateTime, default=datetime.utcnow)

    issue = relationship("Issue", back_populates="admin_notes")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=True)
    user_email = Column(String(150), nullable=False, index=True)
    issue_id = Column(String(50), nullable=True, index=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
