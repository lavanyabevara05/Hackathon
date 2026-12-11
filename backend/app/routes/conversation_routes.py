"""Conversation history and replay routes."""

from __future__ import annotations

from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException

from backend.app.database.mongodb import get_database
from backend.app.middleware.role_middleware import require_volunteer_or_admin
from backend.app.services.conversation_service import list_conversations
from backend.app.utils.response_utils import clean_doc

router = APIRouter(prefix="/api/conversations", tags=["Conversations"])


@router.get("")
async def get_conversations(
    language: Optional[str] = None,
    status: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    volunteer_id: Optional[str] = None,
    limit: int = 200,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    effective_volunteer_id = (
        volunteer_id if current_user["role"] == "admin" else current_user["user_id"]
    )
    items = await list_conversations(
        db=db,
        volunteer_id=effective_volunteer_id,
        language=language,
        status_filter=status,
        category=category,
        search=search,
        limit=limit,
    )
    return {"conversations": items, "total": len(items)}


@router.get("/{conversation_id}")
async def get_conversation_detail(
    conversation_id: str,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    doc = await db["conversations"].find_one({"conversation_id": conversation_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    if current_user["role"] != "admin" and doc.get("volunteer_id") != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Access denied to another volunteer's conversation.")
    return {"conversation": clean_doc(doc)}
