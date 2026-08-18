import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from .database import engine, Base, SessionLocal
from .seed_data import seed_database
from .routes import auth, issues, admin, ai

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("civicfix")

# Ensure required directories exist
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
SAMPLE_IMAGES_DIR = os.path.join(BASE_DIR, "sample_images")
os.makedirs(UPLOADS_DIR, exist_ok=True)
os.makedirs(SAMPLE_IMAGES_DIR, exist_ok=True)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables
    logger.info("Initializing SQLite database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Auto-seed database if empty
    db = SessionLocal()
    try:
        seed_database(db, force=False)
        logger.info("Database verified and seeded successfully.")
    except Exception as e:
        logger.error(f"Error during database seed: {e}")
    finally:
        db.close()
        
    yield
    logger.info("CivicFix backend shutting down...")

app = FastAPI(
    title="CivicFix API",
    description="AI-Powered Local Civic Issue Reporting & Resolution Platform API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
cors_origins_env = os.getenv("CORS_ORIGINS", "*")
origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
if not origins or "*" in origins:
    origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static Files
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")
app.mount("/sample_images", StaticFiles(directory=SAMPLE_IMAGES_DIR), name="sample_images")

# Mount Routers
app.include_router(auth.router)
app.include_router(issues.router)
app.include_router(admin.router)
app.include_router(ai.router)

# Health & Meta endpoints
@app.get("/")
def root():
    return {
        "app": "CivicFix API",
        "tagline": "AI-Powered Local Civic Issue Reporting & Resolution Platform",
        "status": "online",
        "docs": "/docs"
    }

@app.get("/api/health")
def health_check():
    has_groq_key = bool(os.getenv("GROQ_API_KEY", "").strip())
    return {
        "status": "healthy",
        "groq_configured": has_groq_key,
        "ai_engine": "Groq LLaMA 3.3" if has_groq_key else "Deterministic Heuristic Engine (Fallback Active)"
    }

# Safe error handling
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error processing {request.method} {request.url}: {exc}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Something went wrong while processing your request. Please try again."}
    )
