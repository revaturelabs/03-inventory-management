from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from app.database import get_db
from app.utils.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)
from app.utils.date_utils import utc_now
from app.utils.response_utils import success_response
from app.exceptions import (
    DuplicateResourceException,
    ForbiddenException,
)
from app.logger import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


@router.post("/login")
async def login(request: LoginRequest, db: AsyncIOMotorDatabase = Depends(get_db)):
    user = await db.users.find_one({"email": request.email})

    if not user or not verify_password(request.password, user["password"]):
        raise ForbiddenException("login — invalid email or password")

    token = create_access_token(
        data={
            "sub": str(user["_id"]),
            "email": user["email"],
            "role": user["role"],
        }
    )

    logger.info(f"User logged in: {user['email']}")
    return success_response(
        data={
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": str(user["_id"]),
                "email": user["email"],
                "name": user.get("name", ""),
                "role": user["role"],
            },
        },
        message="Login successful",
    )


@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return success_response(data=current_user)
