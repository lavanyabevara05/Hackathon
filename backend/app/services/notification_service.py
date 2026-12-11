"""Notification persistence and real-time dispatch service."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from backend.app.models.notification import build_notification_doc
from backend.app.models.user import new_id
from backend.app.services.websocket_manager import ws_manager
from backend.app.utils.response_utils import clean_doc, clean_docs


async def create_and_dispatch_notification(
    *,
    db: Any,
    event_type: str,
    title: str,
    message: str,
    recipient_role: str,
    recipient_user_id: Optional[str] = None,
    ticket_id: Optional[str] = None,
    conversation_id: Optional[str] = None,
    ws_event: Optional[str] = None,
    ws_payload: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    doc = build_notification_doc(
        notification_id=new_id("NOTIF"),
        event_type=event_type,
        title=title,
        message=message,
        recipient_role=recipient_role,
        recipient_user_id=recipient_user_id,
        ticket_id=ticket_id,
        conversation_id=conversation_id,
    )
    await db["notifications"].insert_one(doc)
    cleaned = clean_doc(doc)

    # Dispatch notification_received + domain event via WebSockets
    if recipient_user_id:
        await ws_manager.send_to_user(recipient_user_id, "notification_received", cleaned)
        if ws_event:
            await ws_manager.send_to_user(recipient_user_id, ws_event, ws_payload or cleaned)
    elif recipient_role == "all":
        await ws_manager.broadcast_all("notification_received", cleaned)
        if ws_event:
            await ws_manager.broadcast_all(ws_event, ws_payload or cleaned)
    else:
        await ws_manager.send_to_role(recipient_role, "notification_received", cleaned)
        if ws_event:
            await ws_manager.send_to_role(recipient_role, ws_event, ws_payload or cleaned)

    return cleaned


async def list_notifications_for_user(
    db: Any, user: Dict[str, Any], limit: int = 50
) -> Dict[str, Any]:
    role = user.get("role")
    user_id = user.get("user_id")
    filt = {
        "$or": [
            {"recipient_user_id": user_id},
            {"recipient_role": role, "recipient_user_id": None},
            {"recipient_role": "all"},
        ]
    }
    docs = await db["notifications"].find(filt).sort("created_at", -1).limit(limit).to_list(length=limit)
    unread_count = await db["notifications"].count_documents({**filt, "is_read": False})
    return {
        "notifications": clean_docs(docs),
        "unread_count": unread_count,
    }


async def mark_notification_read(db: Any, notification_id: str, user: Dict[str, Any]) -> bool:
    res = await db["notifications"].update_one(
        {"notification_id": notification_id},
        {"$set": {"is_read": True}},
    )
    return res.matched_count > 0


async def mark_all_notifications_read(db: Any, user: Dict[str, Any]) -> int:
    role = user.get("role")
    user_id = user.get("user_id")
    filt = {
        "$or": [
            {"recipient_user_id": user_id},
            {"recipient_role": role, "recipient_user_id": None},
            {"recipient_role": "all"},
        ]
    }
    res = await db["notifications"].update_many(filt, {"$set": {"is_read": True}})
    return res.modified_count
