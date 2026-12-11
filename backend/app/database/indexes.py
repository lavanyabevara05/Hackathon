"""Database index initialization for MongoDB collections."""

from __future__ import annotations

from typing import Any


async def ensure_indexes(db: Any) -> None:
    await db["users"].create_index("user_id", unique=True)
    await db["users"].create_index("email", unique=True)
    await db["users"].create_index("username", unique=True)
    await db["users"].create_index("role")

    await db["knowledge_base"].create_index("entry_id", unique=True)
    await db["knowledge_base"].create_index("category")
    await db["knowledge_base"].create_index("verification_status")

    await db["conversations"].create_index("conversation_id", unique=True)
    await db["conversations"].create_index("volunteer_id")
    await db["conversations"].create_index("detected_language")
    await db["conversations"].create_index("created_at")

    await db["helpdesk_tickets"].create_index("ticket_id", unique=True)
    await db["helpdesk_tickets"].create_index("volunteer_id")
    await db["helpdesk_tickets"].create_index("status")
    await db["helpdesk_tickets"].create_index("detected_language")
    await db["helpdesk_tickets"].create_index("created_at")

    await db["notifications"].create_index("notification_id", unique=True)
    await db["notifications"].create_index("recipient_role")
    await db["notifications"].create_index("recipient_user_id")
    await db["notifications"].create_index("created_at")

    await db["audio_files"].create_index("audio_id", unique=True)
    await db["audio_files"].create_index("reference_type")

    await db["activity_logs"].create_index("created_at")
    await db["locations"].create_index("location_id", unique=True)
    await db["emergency_services"].create_index("emergency_id", unique=True)
    await db["emergency_services"].create_index("service_type")
    await db["emergency_services"].create_index("verification_status")
    await db["announcements"].create_index("announcement_id", unique=True)
    await db["announcements"].create_index("created_at")
