"""Notification retrieval and read-state routes."""

from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter, Depends, HTTPException

from backend.app.database.mongodb import get_database
from backend.app.middleware.role_middleware import require_volunteer_or_admin
from backend.app.services.notification_service import (
    list_notifications_for_user,
    mark_all_notifications_read,
    mark_notification_read,
)
from backend.app.utils.response_utils import clean_docs

router = APIRouter(tags=["Notifications & Announcements"])


@router.get("/api/announcements")
async def get_announcements(
    limit: int = 30,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    docs = (
        await db["announcements"]
        .find({})
        .sort("created_at", -1)
        .limit(limit)
        .to_list(length=limit)
    )
    return {"announcements": clean_docs(docs), "total": len(docs)}


@router.get("/api/notifications")
async def get_notifications(
    limit: int = 50,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    return await list_notifications_for_user(db, current_user, limit=limit)


@router.put("/api/notifications/{notification_id}/read")
async def read_notification(
    notification_id: str,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    ok = await mark_notification_read(db, notification_id, current_user)
    if not ok:
        raise HTTPException(status_code=404, detail="Notification not found.")
    return {"message": "Notification marked as read."}


@router.put("/api/notifications/read-all")
async def read_all_notifications(
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    count = await mark_all_notifications_read(db, current_user)
    return {"marked_read": count}
