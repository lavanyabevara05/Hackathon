"""Conversation document builder."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from backend.app.database.mongodb import now_iso


def build_conversation_doc(
    *,
    conversation_id: str,
    volunteer_id: str,
    volunteer_name: str,
    detected_language: str,
    detected_language_name: str,
    original_transcription: str,
    english_transcription: str,
    ai_response_english: str,
    ai_response_native: str,
    original_audio_url: Optional[str] = None,
    audio_url: Optional[str] = None,
    category: str = "General Pushkaralu Information",
    confidence: float = 0.0,
    status: str = "answered",
    is_emergency: bool = False,
    sources: Optional[List[Dict[str, Any]]] = None,
    ticket_id: Optional[str] = None,
    input_mode: str = "voice",
    ai_metadata: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    return {
        "conversation_id": conversation_id,
        "volunteer_id": volunteer_id,
        "volunteer_name": volunteer_name,
        "detected_language": detected_language,
        "detected_language_name": detected_language_name,
        "original_transcription": original_transcription,
        "english_transcription": english_transcription,
        "ai_response_english": ai_response_english,
        "ai_response_native": ai_response_native,
        "original_audio_url": original_audio_url,
        "audio_url": audio_url,
        "category": category,
        "confidence": confidence,
        "status": status,
        "is_emergency": is_emergency,
        "sources": sources or [],
        "ticket_id": ticket_id,
        "input_mode": input_mode,
        "ai_metadata": ai_metadata or {},
        "created_at": now_iso(),
    }
