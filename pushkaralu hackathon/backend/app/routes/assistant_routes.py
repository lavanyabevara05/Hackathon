"""AI Voice and Text Assistant routes (Telugu, Tamil, English, Hindi)."""

from __future__ import annotations

from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from ai.knowledge_retrieval import KNOWLEDGE_CATEGORIES
from ai.language_detection import SUPPORTED_LANGUAGES
from backend.app.database.mongodb import get_database
from backend.app.middleware.role_middleware import require_volunteer_or_admin
from backend.app.schemas.conversation_schema import TextAssistantRequest
from backend.app.services.conversation_service import process_pilgrim_query

router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])


@router.post("/voice")
async def voice_assistant(
    audio: Optional[UploadFile] = File(default=None),
    browser_transcript: Optional[str] = Form(default=None),
    browser_lang_hint: Optional[str] = Form(default=None),
    preferred_language: Optional[str] = Form(default=None),
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    audio_bytes = b""
    filename = "recording.webm"
    content_type = "audio/webm"
    if audio is not None:
        audio_bytes = await audio.read()
        filename = audio.filename or "recording.webm"
        content_type = audio.content_type or "audio/webm"

    if not audio_bytes and not (browser_transcript and browser_transcript.strip()):
        raise HTTPException(status_code=400, detail="Audio recording is empty. Please record again or type your question.")

    lang_hint = preferred_language or browser_lang_hint
    return await process_pilgrim_query(
        db=db,
        volunteer_user=current_user,
        audio_bytes=audio_bytes,
        audio_filename=filename,
        audio_content_type=content_type,
        browser_transcript=browser_transcript,
        browser_lang_hint=lang_hint,
        preferred_language=preferred_language,
    )


@router.post("/text")
async def text_assistant(
    payload: TextAssistantRequest,
    current_user: Dict[str, Any] = Depends(require_volunteer_or_admin),
    db: Any = Depends(get_database),
) -> Dict[str, Any]:
    if not (payload.query and payload.query.strip()):
        raise HTTPException(status_code=400, detail="Please enter a non-empty question.")
    return await process_pilgrim_query(
        db=db,
        volunteer_user=current_user,
        text_query=payload.query,
        preferred_language=payload.language_hint,
    )


@router.get("/languages")
async def supported_languages() -> Dict[str, Any]:
    return {"languages": SUPPORTED_LANGUAGES}


@router.get("/categories")
async def kb_categories() -> Dict[str, Any]:
    return {"categories": KNOWLEDGE_CATEGORIES}
