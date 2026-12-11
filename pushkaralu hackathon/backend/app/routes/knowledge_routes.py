"""Knowledge base & location management routes."""

from __future__ import annotations

from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends

from ai.knowledge_retrieval import KNOWLEDGE_CATEGORIES
from backend.app.database.mongodb import get_database
from backend.app.middleware.role_middleware import require_admin, require_volunteer_or_admin
from backend.app.schemas.helpdesk_schema import (
    KnowledgeBaseCreateRequest,
    KnowledgeBaseUpdateRequest,
    LocationCreateRequest,
    LocationUpdateRequest,
)
from backend.app.services.knowledge_service import (
    create_knowledge_entry,
    create_location,
    delete_knowledge_entry,
    delete_location,
    list_knowledge_entries,
    list_locations,
    update_knowledge_entry,
    update_location,
)

router = APIRouter(tags=["Knowledge Base & Locations"])


@router.get("/api/knowledge-base")
async def get_shared_knowledge_base(
    category: Optional[str] = None,
    search: Optional[str] = None,
    verification_status: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    items = await list_knowledge_entries(
        db=db, category=category, search=search, verification_status=verification_status
    )
    return {"entries": items, "categories": KNOWLEDGE_CATEGORIES, "total": len(items)}


@router.get("/api/locations")
async def get_shared_locations(
    location_type: Optional[str] = None,
    search: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    items = await list_locations(db=db, location_type=location_type, search=search)
    return {"locations": items, "total": len(items)}


@router.get("/api/admin/knowledge-base")
async def admin_list_kb(
    category: Optional[str] = None,
    search: Optional[str] = None,
    verification_status: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    items = await list_knowledge_entries(
        db=db, category=category, search=search, verification_status=verification_status
    )
    return {"entries": items, "categories": KNOWLEDGE_CATEGORIES, "total": len(items)}


@router.post("/api/admin/knowledge-base")
async def admin_create_kb(
    payload: KnowledgeBaseCreateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    entry = await create_knowledge_entry(db, payload.model_dump(), current_user)
    return {"entry": entry}


@router.put("/api/admin/knowledge-base/{entry_id}")
async def admin_update_kb(
    entry_id: str,
    payload: KnowledgeBaseUpdateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    entry = await update_knowledge_entry(db, entry_id, payload.model_dump(exclude_none=True), current_user)
    return {"entry": entry}


@router.delete("/api/admin/knowledge-base/{entry_id}")
async def admin_delete_kb(
    entry_id: str,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    return await delete_knowledge_entry(db, entry_id, current_user)


@router.get("/api/admin/locations")
async def admin_list_locations(
    location_type: Optional[str] = None,
    search: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    items = await list_locations(db=db, location_type=location_type, search=search)
    return {"locations": items, "total": len(items)}


@router.post("/api/admin/locations")
async def admin_create_location(
    payload: LocationCreateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    loc = await create_location(db, payload.model_dump(), current_user)
    return {"location": loc}


@router.put("/api/admin/locations/{location_id}")
async def admin_update_location(
    location_id: str,
    payload: LocationUpdateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    loc = await update_location(db, location_id, payload.model_dump(exclude_none=True), current_user)
    return {"location": loc}


@router.delete("/api/admin/locations/{location_id}")
async def admin_delete_location(
    location_id: str,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    return await delete_location(db, location_id)
