"""Knowledge base & location document builders."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from backend.app.database.mongodb import now_iso


def build_kb_doc(
    *,
    entry_id: str,
    title: str,
    category: str,
    description: str,
    location: str = "",
    address: str = "",
    nearby_landmark: str = "",
    timings: str = "",
    contact_number: str = "",
    available_facilities: Optional[List[str]] = None,
    relevant_languages: Optional[List[str]] = None,
    verification_status: str = "unverified",
    is_sample: bool = True,
    keywords: Optional[List[str]] = None,
    updated_by: str = "system",
) -> Dict[str, Any]:
    return {
        "entry_id": entry_id,
        "title": title.strip(),
        "category": category.strip(),
        "description": description.strip(),
        "location": location.strip(),
        "address": address.strip(),
        "nearby_landmark": nearby_landmark.strip(),
        "timings": timings.strip(),
        "contact_number": contact_number.strip(),
        "available_facilities": available_facilities or [],
        "relevant_languages": relevant_languages or ["te", "ta", "en", "hi"],
        "verification_status": verification_status,
        "is_sample": is_sample,
        "keywords": keywords or [],
        "last_updated": now_iso(),
        "updated_by": updated_by,
    }


def build_emergency_doc(
    *,
    emergency_id: str,
    title: str,
    service_type: str,
    contact_number: str,
    description: str = "",
    location: str = "",
    address: str = "",
    timings: str = "24x7",
    verification_status: str = "unverified",
    is_sample: bool = True,
    updated_by: str = "system",
) -> Dict[str, Any]:
    return {
        "emergency_id": emergency_id,
        "title": title.strip(),
        "service_type": service_type.strip(),
        "contact_number": contact_number.strip(),
        "description": description.strip(),
        "location": location.strip(),
        "address": address.strip(),
        "timings": timings.strip(),
        "verification_status": verification_status,
        "is_sample": is_sample,
        "last_updated": now_iso(),
        "updated_by": updated_by,
    }


def build_location_doc(
    *,
    location_id: str,
    name: str,
    zone: str,
    location_type: str,
    address: str = "",
    landmark: str = "",
    timings: str = "",
    contact_number: str = "",
    crowd_status: str = "normal",
    is_accessible: bool = True,
    verification_status: str = "unverified",
    is_sample: bool = True,
    updated_by: str = "system",
) -> Dict[str, Any]:
    return {
        "location_id": location_id,
        "name": name.strip(),
        "zone": zone.strip(),
        "location_type": location_type.strip(),
        "address": address.strip(),
        "landmark": landmark.strip(),
        "timings": timings.strip(),
        "contact_number": contact_number.strip(),
        "crowd_status": crowd_status,
        "is_accessible": is_accessible,
        "verification_status": verification_status,
        "is_sample": is_sample,
        "last_updated": now_iso(),
        "updated_by": updated_by,
    }


def build_emergency_doc(
    *,
    emergency_id: str,
    title: str,
    service_type: str,
    contact_number: str,
    description: str = "",
    location: str = "",
    address: str = "",
    timings: str = "24x7",
    verification_status: str = "unverified",
    is_sample: bool = True,
    updated_by: str = "system",
) -> Dict[str, Any]:
    return {
        "emergency_id": emergency_id,
        "title": title.strip(),
        "service_type": service_type.strip(),
        "contact_number": contact_number.strip(),
        "description": description.strip(),
        "location": location.strip(),
        "address": address.strip(),
        "timings": timings.strip(),
        "verification_status": verification_status,
        "is_sample": is_sample,
        "last_updated": now_iso(),
        "updated_by": updated_by,
    }
