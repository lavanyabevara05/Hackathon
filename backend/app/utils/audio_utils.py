"""Audio storage and metadata registration helpers."""

from __future__ import annotations

import os
import uuid
from pathlib import Path
from typing import Any, Dict, Optional

from ai.text_to_speech import save_audio
from backend.app.config.settings import get_settings
from backend.app.models.user import build_audio_file_doc, new_id


async def store_uploaded_audio(
    *,
    db: Any,
    audio_bytes: bytes,
    original_filename: str,
    mime_type: str,
    language: str,
    reference_type: str,
    reference_id: str,
) -> Dict[str, Any]:
    settings = get_settings()
    ext = Path(original_filename or "recording.webm").suffix or ".webm"
    safe_name = f"pilgrim_{uuid.uuid4().hex[:12]}{ext}"
    saved = save_audio(
        audio_bytes=audio_bytes,
        audio_dir=settings.audio_upload_path,
        filename=safe_name,
        extension=ext,
    )
    doc = build_audio_file_doc(
        audio_id=new_id("AUD"),
        filename=saved["filename"],
        file_path=saved["file_path"],
        audio_url=saved["audio_url"],
        language=language or "unknown",
        mime_type=mime_type or "audio/webm",
        size_bytes=saved["size_bytes"],
        reference_type=reference_type,
        reference_id=reference_id,
        provider="upload",
    )
    await db["audio_files"].insert_one(doc)
    return saved


async def register_tts_audio(
    *,
    db: Any,
    tts_result: Dict[str, Any],
    language: str,
    reference_type: str,
    reference_id: str,
) -> Optional[str]:
    if not tts_result or not tts_result.get("success") or not tts_result.get("audio_url"):
        return None
    doc = build_audio_file_doc(
        audio_id=new_id("AUD"),
        filename=tts_result.get("filename", os.path.basename(tts_result["audio_url"])),
        file_path=tts_result.get("file_path", ""),
        audio_url=tts_result["audio_url"],
        language=language,
        mime_type="audio/mpeg" if tts_result.get("filename", "").endswith(".mp3") else "audio/wav",
        size_bytes=int(tts_result.get("size_bytes") or 0),
        reference_type=reference_type,
        reference_id=reference_id,
        provider=tts_result.get("provider", "tts"),
    )
    await db["audio_files"].insert_one(doc)
    return tts_result["audio_url"]
