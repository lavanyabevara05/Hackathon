"""Emergency information routes for Public, Volunteer, and Admin dashboards."""

from __future__ import annotations

from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends

from backend.app.database.mongodb import get_database
from backend.app.middleware.role_middleware import require_admin, require_volunteer_or_admin
from backend.app.schemas.helpdesk_schema import EmergencyCreateRequest, EmergencyUpdateRequest
from backend.app.services.emergency_service import (
    EMERGENCY_SERVICE_TYPES,
    create_emergency_service,
    delete_emergency_service,
    list_emergency_services,
    update_emergency_service,
)

router = APIRouter(tags=["Emergency Services"])


@router.get("/api/public/emergency")
async def get_public_emergency(db: Any = Depends(get_database)) -> Dict[str, Any]:
    items = await list_emergency_services(db)
    return {"entries": items, "service_types": EMERGENCY_SERVICE_TYPES, "total": len(items)}


@router.get("/api/emergency")
async def get_volunteer_emergency(
    service_type: Optional[str] = None,
    verification_status: Optional[str] = None,
    search: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    items = await list_emergency_services(
        db,
        service_type=service_type,
        verification_status=verification_status,
        search=search,
    )
    return {"entries": items, "service_types": EMERGENCY_SERVICE_TYPES, "total": len(items)}


@router.get("/api/admin/emergency")
async def admin_list_emergency(
    service_type: Optional[str] = None,
    verification_status: Optional[str] = None,
    search: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    items = await list_emergency_services(
        db,
        service_type=service_type,
        verification_status=verification_status,
        search=search,
    )
    return {"entries": items, "service_types": EMERGENCY_SERVICE_TYPES, "total": len(items)}


@router.post("/api/admin/emergency")
async def admin_create_emergency(
    payload: EmergencyCreateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    entry = await create_emergency_service(db, payload.model_dump(), current_user)
    return {"entry": entry}


@router.put("/api/admin/emergency/{emergency_id}")
async def admin_update_emergency(
    emergency_id: str,
    payload: EmergencyUpdateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    entry = await update_emergency_service(
        db, emergency_id, payload.model_dump(exclude_none=True), current_user
    )
    return {"entry": entry}


@router.delete("/api/admin/emergency/{emergency_id}")
async def admin_delete_emergency(
    emergency_id: str,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    return await delete_emergency_service(db, emergency_id, current_user)
