"""Knowledge Base and Location CRUD services."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from fastapi import HTTPException

from backend.app.database.mongodb import now_iso
from backend.app.models.knowledge_base import build_kb_doc, build_location_doc
from backend.app.models.user import build_activity_log_doc, new_id
from backend.app.services.notification_service import create_and_dispatch_notification
from backend.app.utils.response_utils import clean_doc, clean_docs


async def list_knowledge_entries(
    db: Any,
    category: Optional[str] = None,
    search: Optional[str] = None,
    verification_status: Optional[str] = None,
) -> List[Dict[str, Any]]:
    filt: Dict[str, Any] = {}
    if category and category != "all":
        filt["category"] = category
    if verification_status and verification_status != "all":
        filt["verification_status"] = verification_status
    if search and search.strip():
        q = search.strip()
        filt["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"location": {"$regex": q, "$options": "i"}},
            {"nearby_landmark": {"$regex": q, "$options": "i"}},
            {"keywords": {"$regex": q, "$options": "i"}},
        ]
    docs = await db["knowledge_base"].find(filt).sort("last_updated", -1).to_list(length=500)
    return clean_docs(docs)


async def create_knowledge_entry(
    db: Any, payload: Dict[str, Any], admin_user: Dict[str, Any]
) -> Dict[str, Any]:
    doc = build_kb_doc(
        entry_id=new_id("KB"),
        title=payload["title"],
        category=payload["category"],
        description=payload["description"],
        location=payload.get("location", ""),
        address=payload.get("address", ""),
        nearby_landmark=payload.get("nearby_landmark", ""),
        timings=payload.get("timings", ""),
        contact_number=payload.get("contact_number", ""),
        available_facilities=payload.get("available_facilities", []),
        relevant_languages=payload.get("relevant_languages", ["te", "ta", "en", "hi"]),
        verification_status=payload.get("verification_status", "unverified"),
        is_sample=payload.get("is_sample", False),
        keywords=payload.get("keywords", []),
        updated_by=admin_user["name"],
    )
    await db["knowledge_base"].insert_one(doc)
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="create_kb_entry",
            target_type="knowledge_base",
            target_id=doc["entry_id"],
            details=f"Added KB entry: {doc['title']}",
        )
    )
    await create_and_dispatch_notification(
        db=db,
        event_type="knowledge_updated",
        title="Knowledge Base Updated",
        message=f"New {doc['category']} info added: {doc['title']}",
        recipient_role="volunteer",
    )
    return clean_doc(doc)


async def update_knowledge_entry(
    db: Any, entry_id: str, updates: Dict[str, Any], admin_user: Dict[str, Any]
) -> Dict[str, Any]:
    existing = await db["knowledge_base"].find_one({"entry_id": entry_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Knowledge base entry not found.")

    set_fields = {k: v for k, v in updates.items() if v is not None}
    set_fields["last_updated"] = now_iso()
    set_fields["updated_by"] = admin_user["name"]

    await db["knowledge_base"].update_one({"entry_id": entry_id}, {"$set": set_fields})
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="update_kb_entry",
            target_type="knowledge_base",
            target_id=entry_id,
            details=f"Updated KB entry: {existing['title']}",
        )
    )
    updated = await db["knowledge_base"].find_one({"entry_id": entry_id})
    await create_and_dispatch_notification(
        db=db,
        event_type="knowledge_updated",
        title="Knowledge Base Updated",
        message=f"Updated {updated['category']}: {updated['title']} ({updated['verification_status']})",
        recipient_role="volunteer",
    )
    return clean_doc(updated)


async def delete_knowledge_entry(db: Any, entry_id: str, admin_user: Dict[str, Any]) -> Dict[str, Any]:
    existing = await db["knowledge_base"].find_one({"entry_id": entry_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Knowledge base entry not found.")
    await db["knowledge_base"].delete_one({"entry_id": entry_id})
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=admin_user["user_id"],
            actor_role="admin",
            action="delete_kb_entry",
            target_type="knowledge_base",
            target_id=entry_id,
            details=f"Deleted KB entry: {existing['title']}",
        )
    )
    return {"message": "Knowledge base entry deleted."}


async def list_locations(
    db: Any, location_type: Optional[str] = None, search: Optional[str] = None
) -> List[Dict[str, Any]]:
    filt: Dict[str, Any] = {}
    if location_type and location_type != "all":
        filt["location_type"] = location_type
    if search and search.strip():
        q = search.strip()
        filt["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"zone": {"$regex": q, "$options": "i"}},
            {"landmark": {"$regex": q, "$options": "i"}},
        ]
    docs = await db["locations"].find(filt).sort("last_updated", -1).to_list(length=500)
    return clean_docs(docs)


async def create_location(db: Any, payload: Dict[str, Any], admin_user: Dict[str, Any]) -> Dict[str, Any]:
    doc = build_location_doc(
        location_id=new_id("LOC"),
        name=payload["name"],
        zone=payload["zone"],
        location_type=payload["location_type"],
        address=payload.get("address", ""),
        landmark=payload.get("landmark", ""),
        timings=payload.get("timings", ""),
        contact_number=payload.get("contact_number", ""),
        crowd_status=payload.get("crowd_status", "normal"),
        is_accessible=payload.get("is_accessible", True),
        verification_status=payload.get("verification_status", "unverified"),
        is_sample=payload.get("is_sample", False),
        updated_by=admin_user["name"],
    )
    await db["locations"].insert_one(doc)
    return clean_doc(doc)


async def update_location(
    db: Any, location_id: str, updates: Dict[str, Any], admin_user: Dict[str, Any]
) -> Dict[str, Any]:
    existing = await db["locations"].find_one({"location_id": location_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Location not found.")
    set_fields = {k: v for k, v in updates.items() if v is not None}
    set_fields["last_updated"] = now_iso()
    set_fields["updated_by"] = admin_user["name"]
    await db["locations"].update_one({"location_id": location_id}, {"$set": set_fields})
    updated = await db["locations"].find_one({"location_id": location_id})
    return clean_doc(updated)


async def delete_location(db: Any, location_id: str) -> Dict[str, Any]:
    res = await db["locations"].delete_one({"location_id": location_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Location not found.")
    return {"message": "Location deleted."}
