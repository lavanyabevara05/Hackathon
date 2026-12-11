"""Emergency services CRUD and real-time broadcast service."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from fastapi import HTTPException

from backend.app.database.mongodb import now_iso
from backend.app.models.knowledge_base import build_emergency_doc
from backend.app.models.user import build_activity_log_doc, new_id
from backend.app.services.notification_service import create_and_dispatch_notification
from backend.app.utils.response_utils import clean_doc, clean_docs

EMERGENCY_SERVICE_TYPES = [
    "Ambulance Services",
    "Medical Camps",
    "Hospitals",
    "Police Assistance",
    "River Rescue",
    "Other Emergency Services",
]


async def list_emergency_services(
    db: Any,
    *,
    service_type: Optional[str] = None,
    verification_status: Optional[str] = None,
    search: Optional[str] = None,
) -> List[Dict[str, Any]]:
    filt: Dict[str, Any] = {}
    if service_type and service_type != "all":
        filt["service_type"] = service_type
    if verification_status and verification_status != "all":
        filt["verification_status"] = verification_status
    if search and search.strip():
        q = search.strip()
        filt["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"service_type": {"$regex": q, "$options": "i"}},
            {"contact_number": {"$regex": q, "$options": "i"}},
            {"location": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
        ]

    docs = await db["emergency_services"].find(filt).sort("last_updated", -1).to_list(length=500)
    # Show verified emergency entries first
    docs.sort(key=lambda d: d.get("verification_status") == "verified", reverse=True)
    return clean_docs(docs)


async def create_emergency_service(
    db: Any, payload: Dict[str, Any], admin_user: Dict[str, Any]
) -> Dict[str, Any]:
    doc = build_emergency_doc(
        emergency_id=new_id("EMG"),
        title=payload["title"],
        service_type=payload["service_type"],
        contact_number=payload["contact_number"],
        description=payload.get("description", ""),
        location=payload.get("location", ""),
        address=payload.get("address", ""),
        timings=payload.get("timings", "24x7"),
        verification_status=payload.get("verification_status", "unverified"),
        is_sample=payload.get("is_sample", False),
        updated_by=admin_user["name"],
    )
    await db["emergency_services"].insert_one(doc)
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="create_emergency_service",
            target_type="emergency_service",
            target_id=doc["emergency_id"],
            details=f"Added emergency contact: {doc['title']} ({doc['contact_number']})",
        )
    )
    cleaned = clean_doc(doc)
    await create_and_dispatch_notification(
        db=db,
        event_type="emergency_updated",
        title="Emergency Directory Updated",
        message=f"Added {doc['service_type']}: {doc['title']} — {doc['contact_number']}",
        recipient_role="volunteer",
        ws_event="emergency_updated",
        ws_payload=cleaned,
    )
    return cleaned


async def update_emergency_service(
    db: Any, emergency_id: str, updates: Dict[str, Any], admin_user: Dict[str, Any]
) -> Dict[str, Any]:
    existing = await db["emergency_services"].find_one({"emergency_id": emergency_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Emergency service record not found.")

    set_fields = {k: v for k, v in updates.items() if v is not None}
    set_fields["last_updated"] = now_iso()
    set_fields["updated_by"] = admin_user["name"]

    await db["emergency_services"].update_one({"emergency_id": emergency_id}, {"$set": set_fields})
    updated = clean_doc(await db["emergency_services"].find_one({"emergency_id": emergency_id}))
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="update_emergency_service",
            target_type="emergency_service",
            target_id=emergency_id,
            details=f"Updated emergency contact: {updated['title']}",
        )
    )
    await create_and_dispatch_notification(
        db=db,
        event_type="emergency_updated",
        title="Emergency Directory Updated",
        message=f"Updated {updated['service_type']}: {updated['title']} — {updated['contact_number']}",
        recipient_role="volunteer",
        ws_event="emergency_updated",
        ws_payload=updated,
    )
    return updated


async def delete_emergency_service(
    db: Any, emergency_id: str, admin_user: Dict[str, Any]
) -> Dict[str, Any]:
    existing = await db["emergency_services"].find_one({"emergency_id": emergency_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Emergency service record not found.")
    await db["emergency_services"].delete_one({"emergency_id": emergency_id})
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="delete_emergency_service",
            target_type="emergency_service",
            target_id=emergency_id,
            details=f"Deleted emergency contact: {existing['title']}",
        )
    )
    await create_and_dispatch_notification(
        db=db,
        event_type="emergency_updated",
        title="Emergency Directory Updated",
        message=f"Removed emergency entry: {existing['title']}",
        recipient_role="volunteer",
        ws_event="emergency_updated",
        ws_payload={"emergency_id": emergency_id, "deleted": True},
    )
    return {"message": "Emergency service deleted successfully."}
