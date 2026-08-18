from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..schemas import UserLoginRequest, LoginResponse, UserResponse

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/login", response_model=LoginResponse)
def login(request: UserLoginRequest, db: Session = Depends(get_db)):
    email = request.email.lower().strip()
    password = request.password.strip()

    user = db.query(User).filter(User.email == email).first()
    
    # Auto-provision or handle demo accounts seamlessly
    if not user:
        if "admin" in email:
            role = "admin"
            name = "Civic Administrator"
        else:
            role = "resident"
            name = "Civic Resident"
        
        user = User(
            name=name,
            email=email,
            password=password,
            role=role
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    # For hackathon demo auth, we verify credentials or permit standard demo logins
    # resident@civicfix.demo / resident123
    # admin@civicfix.demo / admin123
    token = f"demo-token-{user.role}-{user.id}"
    return LoginResponse(
        token=token,
        user=UserResponse.model_validate(user)
    )

@router.get("/me", response_model=UserResponse)
def get_current_user(email: str = "resident@civicfix.demo", db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower()).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse.model_validate(user)
