"""Authentication routes."""

from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials

from backend.app.config.security import hash_password, verify_password
from backend.app.database.mongodb import get_database, now_iso
from backend.app.middleware.auth_middleware import (
    _sanitize_user,
    bearer_scheme,
    get_current_user,
    revoke_token,
)
from backend.app.schemas.auth_schema import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
)
from backend.app.schemas.user_schema import ProfileUpdateRequest
from backend.app.services.auth_service import authenticate_user
from backend.app.services.notification_service import create_and_dispatch_notification

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/login")
async def login(payload: LoginRequest, db: Any = Depends(get_database)) -> Dict[str, Any]:
    return await authenticate_user(db, payload.identifier, payload.password)


@router.post("/logout")
async def logout(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    current_user: Dict[str, Any] = Depends(get_current_user),
) -> Dict[str, Any]:
    if credentials and credentials.credentials:
        revoke_token(credentials.credentials)
    return {"message": "Logged out successfully.", "user_id": current_user["user_id"]}


@router.get("/me")
async def get_me(current_user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
    return {"user": current_user}


@router.post("/forgot-password")
async def forgot_password(
    payload: ForgotPasswordRequest, db: Any = Depends(get_database)
) -> Dict[str, Any]:
    ident = payload.identifier.strip().lower()
    user = await db["users"].find_one({"$or": [{"email": ident}, {"username": ident}]})
    if user:
        await create_and_dispatch_notification(
            db=db,
            event_type="password_reset_request",
            title="Password Reset Requested",
            message=f"User {user['name']} ({user['username']}, {user['role']}) requested a password reset.",
            recipient_role="admin",
        )
    return {
        "message": (
            "If an account matches that email or username, an administrator has been notified "
            "to assist with resetting your password."
        )
    }


@router.put("/change-password")
async def change_password(
    payload: ChangePasswordRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    user = await db["users"].find_one({"user_id": current_user["user_id"]})
    if not user or not verify_password(payload.current_password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    await db["users"].update_one(
        {"user_id": current_user["user_id"]},
        {"$set": {"password_hash": hash_password(payload.new_password), "updated_at": now_iso()}},
    )
    return {"message": "Password updated successfully."}


@router.put("/profile")
async def update_profile(
    payload: ProfileUpdateRequest,
    current_user: Dict[str, Any] = Depends(get_current_user),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    fields = {"updated_at": now_iso()}
    if payload.name is not None:
        fields["name"] = payload.name.strip()
    if payload.phone is not None:
        fields["phone"] = payload.phone.strip() or None
    if payload.assigned_location is not None:
        fields["assigned_location"] = payload.assigned_location.strip() or None
    await db["users"].update_one({"user_id": current_user["user_id"]}, {"$set": fields})
    updated = await db["users"].find_one({"user_id": current_user["user_id"]})
    return {"user": _sanitize_user(updated)}
