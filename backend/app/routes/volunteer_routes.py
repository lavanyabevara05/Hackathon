"""Volunteer dashboard summary route."""

from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter, Depends

from backend.app.database.mongodb import get_database
from backend.app.middleware.role_middleware import require_volunteer_or_admin
from backend.app.utils.response_utils import clean_docs

router = APIRouter(prefix="/api/volunteer", tags=["Volunteer"])


@router.get("/dashboard")
async def volunteer_dashboard(
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    vid = current_user["user_id"]
    total_conversations = await db["conversations"].count_documents({"volunteer_id": vid})
    answered_queries = await db["conversations"].count_documents({"volunteer_id": vid, "status": "answered"})
    unanswered_queries = await db["conversations"].count_documents(
        {"volunteer_id": vid, "status": {"$ne": "answered"}}
    )
    recent_conversations = (
        await db["conversations"]
        .find({"volunteer_id": vid})
        .sort("created_at", -1)
        .limit(6)
        .to_list(6)
    )
    unanswered_list = (
        await db["conversations"]
        .find({"volunteer_id": vid, "status": {"$ne": "answered"}})
        .sort("created_at", -1)
        .limit(6)
        .to_list(6)
    )
    recent_announcements = (
        await db["announcements"]
        .find({})
        .sort("created_at", -1)
        .limit(10)
        .to_list(10)
    )

    return {
        "stats": {
            "total_conversations": total_conversations,
            "answered_queries": answered_queries,
            "unanswered_queries": unanswered_queries,
        },
        "recent_conversations": clean_docs(recent_conversations),
        "unanswered_queries": clean_docs(unanswered_list),
        "announcements": clean_docs(recent_announcements),
    }
