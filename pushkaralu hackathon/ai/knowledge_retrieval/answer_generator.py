"""Grounded answer generator using verified knowledge base records only."""

from __future__ import annotations

from typing import Any, Dict, List

from .confidence_checker import evaluate_confidence
from .retriever import retrieve_knowledge


def _format_entry(entry: Dict[str, Any]) -> str:
    parts: List[str] = []
    title = entry.get("title")
    desc = entry.get("description")
    location = entry.get("location")
    address = entry.get("address")
    landmark = entry.get("nearby_landmark")
    timings = entry.get("timings")
    contact = entry.get("contact_number")
    facilities = entry.get("available_facilities") or []

    if title:
        parts.append(f"{title}.")
    if desc:
        parts.append(desc.strip().rstrip(".") + ".")
    if location:
        loc_line = f"Location: {location}"
        if address:
            loc_line += f" ({address})"
        parts.append(loc_line + ".")
    if landmark:
        parts.append(f"Nearby landmark: {landmark}.")
    if timings:
        parts.append(f"Timings: {timings}.")
    if contact:
        parts.append(f"Contact: {contact}.")
    if facilities:
        parts.append("Facilities: " + ", ".join(facilities) + ".")
    return " ".join(parts)


def generate_answer(
    english_query: str,
    kb_entries: List[Dict[str, Any]],
    language_uncertain: bool = False,
    translation_failed: bool = False,
    confidence_threshold: float = 0.35,
) -> Dict[str, Any]:
    """
    Generate a concise, strictly factual English answer from verified KB entries.
    Never fabricates ghat timings, medical camp locations, phone numbers, routes,
    accommodation, or food centre details.
    """
    retrieval = retrieve_knowledge(english_query, kb_entries)
    safety = evaluate_confidence(
        retrieval_result=retrieval,
        language_uncertain=language_uncertain,
        translation_failed=translation_failed,
        threshold=confidence_threshold,
    )

    category = retrieval["identified_category"]
    is_emergency = retrieval["is_emergency"]
    emergency_entries = retrieval.get("emergency_entries") or []

    if safety["ask_repeat"]:
        return {
            "answered": False,
            "needs_human": False,
            "ask_repeat": True,
            "category": category,
            "is_emergency": is_emergency,
            "confidence": 0.0,
            "answer_english": (
                "I could not clearly determine the language or question. "
                "Please speak clearly again or type your question in Telugu, Tamil, English, or Hindi."
            ),
            "sources": [],
            "emergency_cards": [],
            "reason": safety["reason"],
        }

    if safety["confident"]:
        top_entry = retrieval["verified_matches"][0]
        answer_text = _format_entry(top_entry)
        sources = [
            {
                "id": str(e.get("id") or e.get("_id") or ""),
                "title": e.get("title"),
                "category": e.get("category"),
                "verification_status": e.get("verification_status"),
                "relevance_score": e.get("relevance_score"),
            }
            for e in retrieval["verified_matches"][:2]
        ]
        return {
            "answered": True,
            "needs_human": False,
            "ask_repeat": False,
            "category": category,
            "is_emergency": is_emergency,
            "confidence": safety["confidence_score"],
            "answer_english": answer_text,
            "sources": sources,
            "emergency_cards": emergency_entries if is_emergency else [],
            "reason": safety["reason"],
        }

    # Not confident or only unverified records exist -> mark as needing human volunteer assistance
    if is_emergency and emergency_entries:
        verified_emg = [e for e in emergency_entries if e.get("verification_status") == "verified"]
        if verified_emg:
            emg_summary = " ".join(_format_entry(e) for e in verified_emg[:2])
            msg = (
                f"Immediate emergency assistance information: {emg_summary} "
                "Human volunteer assistance is recommended for follow-up."
            )
        else:
            msg = (
                "Verified official emergency details for this specific request are not yet confirmed in the knowledge base. "
                "Please assist the pilgrim directly or contact the nearest uniformed volunteer / emergency desk (112 / 108)."
            )
    else:
        msg = (
            "Verified official information for this query is not available in the Pushkaralu knowledge base. "
            "Human volunteer assistance is needed — please assist the pilgrim directly rather than guessing."
        )

    return {
        "answered": False,
        "needs_human": safety["needs_human"],
        "ask_repeat": False,
        "category": category,
        "is_emergency": is_emergency,
        "confidence": safety["confidence_score"],
        "answer_english": msg,
        "sources": [],
        "emergency_cards": emergency_entries,
        "reason": safety["reason"],
    }
