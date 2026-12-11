"""Notification document builder."""

from __future__ import annotations

from typing import Any, Dict, Optional

from backend.app.database.mongodb import now_iso


def build_notification_doc(
    *,
    notification_id: str,
    event_type: str,
    title: str,
    message: str,
    recipient_role: str,
    recipient_user_id: Optional[str] = None,
    ticket_id: Optional[str] = None,
    conversation_id: Optional[str] = None,
) -> Dict[str, Any]:
    return {
        "notification_id": notification_id,
        "event_type": event_type,
        "title": title,
        "message": message,
        "recipient_role": recipient_role,
        "recipient_user_id": recipient_user_id,
        "ticket_id": ticket_id,
        "conversation_id": conversation_id,
        "is_read": False,
        "created_at": now_iso(),
    }
