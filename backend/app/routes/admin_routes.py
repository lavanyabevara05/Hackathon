"""Admin overview, volunteer management, reports, announcements, and settings routes."""

from __future__ import annotations

from collections import Counter
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException

from ai.language_detection import SUPPORTED_LANGUAGES
from backend.app.config.settings import get_settings
from backend.app.database.mongodb import db_manager, get_database, now_iso
from backend.app.middleware.role_middleware import require_admin
from backend.app.models.user import build_activity_log_doc, new_id
from backend.app.schemas.helpdesk_schema import AnnouncementRequest, SettingsUpdateRequest
from backend.app.schemas.user_schema import (
    ResetPasswordRequest,
    VolunteerCreateRequest,
    VolunteerUpdateRequest,
)
from backend.app.services.auth_service import (
    create_volunteer,
    delete_volunteer,
    get_volunteer_activity,
    list_volunteers,
    reset_volunteer_password,
    update_volunteer,
)
from backend.app.services.notification_service import create_and_dispatch_notification
from backend.app.utils.response_utils import clean_doc, clean_docs

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard")
async def admin_dashboard(
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    total_volunteers = await db["users"].count_documents({"role": "volunteer"})
    active_volunteers = await db["users"].count_documents({"role": "volunteer", "is_active": True})
    total_conversations = await db["conversations"].count_documents({})
    ai_answered = await db["conversations"].count_documents({"status": "answered"})
    unresolved_queries = await db["conversations"].count_documents({"status": {"$ne": "answered"}})
    verified_kb_entries = await db["knowledge_base"].count_documents({"verification_status": "verified"})

    all_convs = await db["conversations"].find({}).to_list(length=2000)
    lang_counter = Counter(c.get("detected_language", "en") for c in all_convs)
    language_distribution = [
        {
            "code": code,
            "name": meta["name"],
            "native_name": meta["native_name"],
            "count": lang_counter.get(code, 0),
        }
        for code, meta in SUPPORTED_LANGUAGES.items()
    ]

    recent_activity = (
        await db["activity_logs"].find({}).sort("created_at", -1).limit(12).to_list(12)
    )
    recent_announcements = (
        await db["announcements"].find({}).sort("created_at", -1).limit(5).to_list(5)
    )

    return {
        "stats": {
            "total_volunteers": total_volunteers,
            "active_volunteers": active_volunteers,
            "total_conversations": total_conversations,
            "ai_answered_queries": ai_answered,
            "unresolved_queries": unresolved_queries,
            "verified_kb_entries": verified_kb_entries,
        },
        "language_distribution": language_distribution,
        "recent_activity": clean_docs(recent_activity),
        "recent_announcements": clean_docs(recent_announcements),
    }


@router.get("/volunteers")
async def get_volunteers(
    search: Optional[str] = None,
    status: Optional[str] = None,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    items = await list_volunteers(db, search=search, status_filter=status)
    return {"volunteers": items, "total": len(items)}


@router.post("/volunteers")
async def add_volunteer(
    payload: VolunteerCreateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    volunteer = await create_volunteer(db, payload.model_dump(), current_user)
    return {"volunteer": volunteer}


@router.put("/volunteers/{volunteer_id}")
async def edit_volunteer(
    volunteer_id: str,
    payload: VolunteerUpdateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    volunteer = await update_volunteer(db, volunteer_id, payload.model_dump(exclude_none=True), current_user)
    return {"volunteer": volunteer}


@router.post("/volunteers/{volunteer_id}/reset-password")
async def admin_reset_volunteer_password(
    volunteer_id: str,
    payload: ResetPasswordRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    return await reset_volunteer_password(db, volunteer_id, payload.new_password, current_user)


@router.get("/volunteers/{volunteer_id}/activity")
async def admin_volunteer_activity(
    volunteer_id: str,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    return await get_volunteer_activity(db, volunteer_id)


@router.delete("/volunteers/{volunteer_id}")
async def remove_volunteer(
    volunteer_id: str,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    return await delete_volunteer(db, volunteer_id, current_user)


@router.get("/reports")
async def admin_reports(
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    convs = await db["conversations"].find({}).to_list(length=5000)
    kb_entries = await db["knowledge_base"].find({}).to_list(length=1000)
    volunteers = await db["users"].find({"role": "volunteer"}).to_list(length=500)

    lang_counts = Counter(c.get("detected_language", "en") for c in convs)
    cat_counts = Counter(c.get("category", "General Pushkaralu Information") for c in convs)

    vol_perf = []
    for v in volunteers:
        vid = v["user_id"]
        v_convs = [c for c in convs if c.get("volunteer_id") == vid]
        vol_perf.append(
            {
                "volunteer_id": vid,
                "name": v.get("name"),
                "assigned_location": v.get("assigned_location") or "Unassigned",
                "is_active": v.get("is_active", True),
                "conversations": len(v_convs),
                "unanswered_queries": sum(1 for c in v_convs if c.get("status") != "answered"),
            }
        )

    ai_answered_count = sum(1 for c in convs if c.get("status") == "answered")
    unanswered_count = len(convs) - ai_answered_count

    return {
        "summary": {
            "total_conversations": len(convs),
            "ai_answered": ai_answered_count,
            "unanswered_queries": unanswered_count,
            "ai_resolution_rate": round((ai_answered_count / len(convs) * 100), 1) if convs else 0.0,
            "verified_kb_entries": sum(1 for k in kb_entries if k.get("verification_status") == "verified"),
            "unverified_kb_entries": sum(1 for k in kb_entries if k.get("verification_status") != "verified"),
        },
        "by_language": [
            {
                "code": code,
                "name": meta["name"],
                "native_name": meta["native_name"],
                "count": lang_counts.get(code, 0),
            }
            for code, meta in SUPPORTED_LANGUAGES.items()
        ],
        "by_category": [
            {"category": cat, "count": cnt} for cat, cnt in cat_counts.most_common()
        ],
        "volunteer_performance": vol_perf,
    }


@router.get("/settings")
async def get_admin_settings(
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    cfg = get_settings()
    stored = await db["system_settings"].find_one({"key": "ai_settings"}) or {}
    return {
        "database_mode": db_manager.mode,
        "ai_confidence_threshold": stored.get("ai_confidence_threshold", cfg.AI_CONFIDENCE_THRESHOLD),
        "asr_provider": stored.get("asr_provider", cfg.ASR_PROVIDER),
        "translation_provider": stored.get("translation_provider", cfg.TRANSLATION_PROVIDER),
        "tts_provider": stored.get("tts_provider", cfg.TTS_PROVIDER),
        "integrations": {
            "huggingface_configured": bool(cfg.HUGGINGFACE_API_KEY),
            "whisper_model": cfg.HF_WHISPER_MODEL,
            "translation_model": cfg.HF_TRANSLATION_MODEL,
            "openai_whisper_configured": bool(cfg.OPENAI_API_KEY),
            "indic_tts_endpoint_configured": bool(cfg.INDIC_TTS_URL),
        },
    }


@router.put("/settings")
async def update_admin_settings(
    payload: SettingsUpdateRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    updates["key"] = "ai_settings"
    updates["updated_at"] = now_iso()
    updates["updated_by"] = current_user["name"]
    await db["system_settings"].update_one({"key": "ai_settings"}, {"$set": updates}, upsert=True)
    return await get_admin_settings(current_user=current_user, db=db)


@router.post("/announcements")
async def broadcast_announcement(
    payload: AnnouncementRequest,
    current_user: Dict[str, Any] = Depends(require_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    title = payload.title.strip()
    message = payload.message.strip()
    if len(title) < 2 or len(message) < 3:
        raise HTTPException(
            status_code=400,
            detail="Broadcast title and message cannot be empty.",
        )

    announcement_doc = {
        "announcement_id": new_id("ANN"),
        "title": title,
        "message": message,
        "created_by": current_user["name"],
        "created_by_id": current_user["user_id"],
        "created_at": now_iso(),
    }
    await db["announcements"].insert_one(announcement_doc)
    await db["activity_logs"].insert_one(
        build_activity_log_doc(
            actor_id=current_user["user_id"],
            actor_role="admin",
            action="broadcast_announcement",
            target_type="announcement",
            target_id=announcement_doc["announcement_id"],
            details=f"Broadcast sent: {title}",
        )
    )
    cleaned_ann = clean_doc(announcement_doc)

    notif = await create_and_dispatch_notification(
        db=db,
        event_type="announcement",
        title=title,
        message=message,
        recipient_role="all",
        ws_event="announcement_received",
        ws_payload=cleaned_ann,
    )
    return {"announcement": cleaned_ann, "notification": notif}
