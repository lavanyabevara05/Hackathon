"""Top-level transcription entry point."""

from __future__ import annotations

from typing import Any, Dict, Optional

from .whisper_service import WhisperService

_default_service: Optional[WhisperService] = None


def get_whisper_service() -> WhisperService:
    global _default_service
    if _default_service is None:
        _default_service = WhisperService()
    return _default_service


async def transcribe_audio(
    audio_bytes: bytes,
    filename: str = "recording.webm",
    content_type: str = "audio/webm",
    browser_transcript: Optional[str] = None,
    browser_lang_hint: Optional[str] = None,
) -> Dict[str, Any]:
    """Transcribe pilgrim audio and detect language automatically."""
    service = get_whisper_service()
    return await service.transcribe_bytes(
        audio_bytes=audio_bytes,
        filename=filename,
        content_type=content_type,
        browser_transcript=browser_transcript,
        browser_lang_hint=browser_lang_hint,
    )
