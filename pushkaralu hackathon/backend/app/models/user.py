"""Domain model constants and document builders."""

from __future__ import annotations

import uuid
from typing import Any, Dict, List, Optional

from backend.app.database.mongodb import now_iso


def new_id(prefix: str) -> str:
    return f"{prefix}{uuid.uuid4().hex[:8].upper()}"


def build_user_doc(
    *,
    user_id: str,
    name: str,
    email: str,
    username: str,
    password_hash: str,
    role: str,
    phone: Optional[str] = None,
    assigned_location: Optional[str] = None,
    is_active: bool = True,
) -> Dict[str, Any]:
    ts = now_iso()
    return {
        "user_id": user_id,
        "name": name.strip(),
        "email": email.strip().lower(),
        "username": username.strip().lower(),
        "password_hash": password_hash,
        "role": role,
        "phone": (phone or "").strip() or None,
        "assigned_location": (assigned_location or "").strip() or None,
        "is_active": is_active,
        "created_at": ts,
        "updated_at": ts,
        "last_login": None,
    }


def build_audio_file_doc(
    *,
    audio_id: str,
    filename: str,
    file_path: str,
    audio_url: str,
    language: str,
    mime_type: str,
    size_bytes: int,
    reference_type: str,
    reference_id: str,
    provider: str = "tts",
) -> Dict[str, Any]:
    return {
        "audio_id": audio_id,
        "filename": filename,
        "file_path": file_path,
        "audio_url": audio_url,
        "language": language,
        "mime_type": mime_type,
        "size_bytes": size_bytes,
        "reference_type": reference_type,
        "reference_id": reference_id,
        "provider": provider,
        "created_at": now_iso(),
    }


def build_activity_log_doc(
    *,
    actor_id: str,
    actor_role: str,
    action: str,
    target_type: str,
    target_id: str,
    details: Optional[str] = None,
) -> Dict[str, Any]:
    return {
        "log_id": new_id("LOG"),
        "actor_id": actor_id,
        "actor_role": actor_role,
        "action": action,
        "target_type": target_type,
        "target_id": target_id,
        "details": details or "",
        "created_at": now_iso(),
    }
