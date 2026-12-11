"""Authentication and user account management service."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status

from backend.app.config.security import create_access_token, hash_password, verify_password
from backend.app.database.mongodb import now_iso
from backend.app.middleware.auth_middleware import _sanitize_user
from backend.app.models.user import build_activity_log_doc, build_user_doc, new_id
from backend.app.utils.response_utils import clean_docs


async def authenticate_user(db: Any, identifier: str, password: str) -> Dict[str, Any]:
    ident = identifier.strip().lower()
    user = await db["users"].find_one({"$or": [{"email": ident}, {"username": ident}]})
    if not user or not verify_password(password, user.get("password_hash", "")):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email/username or password.",
        )

    if not user.get("is_active", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive. Please contact an administrator.",
        )

    await db["users"].update_one(
        {"user_id": user["user_id"]},
        {"$set": {"last_login": now_iso()}},
    )
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=user["user_id"],
            actor_role=user["role"],
            action="login",
            target_type="user",
            target_id=user["user_id"],
            details=f"{user['role'].capitalize()} logged in",
        )
    )

    user["last_login"] = now_iso()
    token = create_access_token({"sub": user["user_id"], "role": user["role"]})
    return {"access_token": token, "token_type": "bearer", "user": _sanitize_user(user)}


async def create_volunteer(db: Any, payload: Dict[str, Any], admin_user: Dict[str, Any]) -> Dict[str, Any]:
    email = payload["email"].strip().lower()
    username = payload["username"].strip().lower()
    existing = await db["users"].find_one({"$or": [{"email": email}, {"username": username}]})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email or username already exists.",
        )

    user_doc = build_user_doc(
        user_id=new_id("VOL"),
        name=payload["name"],
        email=email,
        username=username,
        password_hash=hash_password(payload["password"]),
        role="volunteer",
        phone=payload.get("phone"),
        assigned_location=payload.get("assigned_location"),
        is_active=payload.get("is_active", True),
    )
    await db["users"].insert_one(user_doc)
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="create_volunteer",
            target_type="user",
            target_id=user_doc["user_id"],
            details=f"Created volunteer account {user_doc['username']}",
        )
    )
    return _sanitize_user(user_doc)


async def list_volunteers(
    db: Any,
    search: Optional[str] = None,
    status_filter: Optional[str] = None,
) -> List[Dict[str, Any]]:
    filt: Dict[str, Any] = {"role": "volunteer"}
    if status_filter == "active":
        filt["is_active"] = True
    elif status_filter == "inactive":
        filt["is_active"] = False

    if search and search.strip():
        q = search.strip()
        filt["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"email": {"$regex": q, "$options": "i"}},
            {"username": {"$regex": q, "$options": "i"}},
            {"assigned_location": {"$regex": q, "$options": "i"}},
        ]

    docs = await db["users"].find(filt).sort("created_at", -1).to_list(length=500)
    return [_sanitize_user(d) for d in docs]


async def update_volunteer(
    db: Any, volunteer_id: str, updates: Dict[str, Any], admin_user: Dict[str, Any]
) -> Dict[str, Any]:
    user = await db["users"].find_one({"user_id": volunteer_id, "role": "volunteer"})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Volunteer not found.")

    set_fields: Dict[str, Any] = {"updated_at": now_iso()}
    for key in ("name", "phone", "assigned_location", "is_active"):
        if updates.get(key) is not None:
            set_fields[key] = updates[key]
    if updates.get("email") is not None:
        new_email = updates["email"].strip().lower()
        conflict = await db["users"].find_one({"email": new_email, "user_id": {"$ne": volunteer_id}})
        if conflict:
            raise HTTPException(status_code=409, detail="Email is already in use.")
        set_fields["email"] = new_email
    if updates.get("username") is not None:
        new_uname = updates["username"].strip().lower()
        conflict = await db["users"].find_one({"username": new_uname, "user_id": {"$ne": volunteer_id}})
        if conflict:
            raise HTTPException(status_code=409, detail="Username is already in use.")
        set_fields["username"] = new_uname

    await db["users"].update_one({"user_id": volunteer_id}, {"$set": set_fields})
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="update_volunteer",
            target_type="user",
            target_id=volunteer_id,
            details=f"Updated volunteer fields: {', '.join(set_fields.keys())}",
        )
    )
    updated = await db["users"].find_one({"user_id": volunteer_id})
    return _sanitize_user(updated)


async def reset_volunteer_password(
    db: Any, volunteer_id: str, new_password: str, admin_user: Dict[str, Any]
) -> Dict[str, Any]:
    user = await db["users"].find_one({"user_id": volunteer_id, "role": "volunteer"})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Volunteer not found.")
    await db["users"].update_one(
        {"user_id": volunteer_id},
        {"$set": {"password_hash": hash_password(new_password), "updated_at": now_iso()}},
    )
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="reset_volunteer_password",
            target_type="user",
            target_id=volunteer_id,
            details=f"Admin reset password for {user['username']}",
        )
    )
    return {"message": "Volunteer password reset successfully."}


async def delete_volunteer(db: Any, volunteer_id: str, admin_user: Dict[str, Any]) -> Dict[str, Any]:
    user = await db["users"].find_one({"user_id": volunteer_id, "role": "volunteer"})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Volunteer not found.")
    await db["users"].delete_one({"user_id": volunteer_id})
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="delete_volunteer",
            target_type="user",
            target_id=volunteer_id,
            details=f"Deleted volunteer {user['username']}",
        )
    )
    return {"message": "Volunteer deleted successfully."}


async def get_volunteer_activity(db: Any, volunteer_id: str) -> Dict[str, Any]:
    user = await db["users"].find_one({"user_id": volunteer_id, "role": "volunteer"})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Volunteer not found.")
    conv_count = await db["conversations"].count_documents({"volunteer_id": volunteer_id})
    unanswered_count = await db["conversations"].count_documents(
        {"volunteer_id": volunteer_id, "status": {"$ne": "answered"}}
    )
    logs = await db["activity_logs"].find({"actor_id": volunteer_id}).sort("created_at", -1).limit(20).to_list(20)
    return {
        "volunteer": _sanitize_user(user),
        "conversations_count": conv_count,
        "unanswered_count": unanswered_count,
        "recent_logs": clean_docs(logs),
    }
