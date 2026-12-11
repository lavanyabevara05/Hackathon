"""Retrieval-based search over the Pushkaralu knowledge base."""

from __future__ import annotations

import re
from typing import Any, Dict, List, Tuple

KNOWLEDGE_CATEGORIES: List[str] = [
    "Bathing Ghats",
    "Ghat Timings",
    "Routes and Navigation",
    "Medical Camps",
    "Emergency Services",
    "Food Distribution Centres",
    "Accommodation Centres",
    "Drinking Water Facilities",
    "Public Toilets",
    "Parking Areas",
    "Bus and Railway Information",
    "Lost and Found",
    "Accessibility Facilities",
    "General Pushkaralu Information",
]

CATEGORY_KEYWORDS: Dict[str, List[str]] = {
    "Bathing Ghats": ["ghat", "ghats", "bath", "bathing", "snanam", "snan", "river", "godavari", "dip", "pushkar"],
    "Ghat Timings": ["timing", "timings", "time", "hours", "open", "close", "muhurtam", "schedule", "morning", "evening"],
    "Routes and Navigation": ["route", "routes", "way", "direction", "directions", "reach", "navigate", "map", "road", "entry", "gate"],
    "Medical Camps": ["medical", "doctor", "hospital", "clinic", "first aid", "medicine", "health", "sick", "injured", "camp", "ors"],
    "Emergency Services": ["emergency", "ambulance", "police", "fire", "rescue", "helpline", "urgent", "sos", "accident", "drowning"],
    "Food Distribution Centres": ["food", "annadanam", "meal", "meals", "eat", "prasad", "canteen", "breakfast", "lunch", "dinner", "hungry"],
    "Accommodation Centres": ["stay", "accommodation", "room", "rooms", "hotel", "dharamshala", "lodge", "shelter", "rest", "sleep", "tent"],
    "Drinking Water Facilities": ["water", "drinking", "thirsty", "kiosk", "bottle", "tap", "hydration"],
    "Public Toilets": ["toilet", "toilets", "washroom", "restroom", "bathroom", "sanitation", "loo"],
    "Parking Areas": ["parking", "park", "car", "bike", "vehicle", "two-wheeler", "bus parking"],
    "Bus and Railway Information": ["bus", "train", "railway", "station", "shuttle", "transport", "apsrtc", "auto", "e-cart"],
    "Lost and Found": ["lost", "found", "missing", "child", "elder", "separated", "belongings", "bag", "phone"],
    "Accessibility Facilities": ["wheelchair", "elderly", "senior", "disabled", "differently abled", "ramp", "ecart", "e-cart", "handicap"],
    "General Pushkaralu Information": ["pushkaralu", "festival", "dates", "rules", "guidelines", "history", "info", "information", "help"],
}

STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "to", "of", "in", "on", "at",
    "for", "from", "by", "with", "about", "and", "or", "where", "what", "when", "how",
    "which", "who", "can", "i", "we", "you", "my", "our", "me", "there", "near", "nearest",
    "find", "get", "tell", "please", "any", "do", "does",
}


def tokenize(text: str) -> List[str]:
    words = re.findall(r"[a-z0-9]+", (text or "").lower())
    return [w for w in words if w not in STOPWORDS and len(w) > 1]


def identify_category(english_query: str) -> Tuple[str, bool]:
    """Identify the best matching Pushkaralu category and whether the query is urgent/emergency."""
    q_lower = (english_query or "").lower()
    tokens = set(tokenize(q_lower))
    best_cat = "General Pushkaralu Information"
    best_hits = 0

    for category, kws in CATEGORY_KEYWORDS.items():
        hits = 0
        for kw in kws:
            if " " in kw:
                if kw in q_lower:
                    hits += 2
            elif kw in tokens or kw in q_lower:
                hits += 1
        if hits > best_hits:
            best_hits = hits
            best_cat = category

    is_emergency = best_cat in ("Emergency Services", "Medical Camps") or any(
        w in q_lower for w in ("emergency", "ambulance", "police", "rescue", "accident", "heart", "unconscious", "missing child")
    )
    return best_cat, is_emergency


def score_entry(query_tokens: List[str], query_category: str, entry: Dict[str, Any]) -> float:
    if not query_tokens:
        return 0.0

    title = (entry.get("title") or "").lower()
    category = (entry.get("category") or "").lower()
    description = (entry.get("description") or "").lower()
    location = (entry.get("location") or "").lower()
    landmark = (entry.get("nearby_landmark") or "").lower()
    facilities = " ".join(entry.get("available_facilities") or []).lower()
    keywords = " ".join(entry.get("keywords") or []).lower()

    haystack_tokens = set(tokenize(" ".join([title, category, description, location, landmark, facilities, keywords])))
    title_tokens = set(tokenize(title))
    keyword_tokens = set(tokenize(keywords))

    matched = 0.0
    for qt in query_tokens:
        if qt in title_tokens or qt in keyword_tokens:
            matched += 1.35
        elif qt in haystack_tokens:
            matched += 1.0
        elif any(qt in ht or ht in qt for ht in haystack_tokens if len(ht) > 3):
            matched += 0.65

    base_score = min(1.0, matched / max(len(query_tokens), 1))
    if category == query_category.lower():
        base_score = min(1.0, base_score + 0.18)

    return round(base_score, 3)


def retrieve_knowledge(
    english_query: str,
    kb_entries: List[Dict[str, Any]],
    top_k: int = 5,
) -> Dict[str, Any]:
    """
    Search knowledge base entries and separate verified matches from unverified/sample ones.
    """
    query_category, is_emergency = identify_category(english_query)
    q_tokens = tokenize(english_query)

    scored: List[Dict[str, Any]] = []
    for entry in kb_entries:
        score = score_entry(q_tokens, query_category, entry)
        if score > 0.15:
            scored.append({**entry, "relevance_score": score})

    scored.sort(key=lambda item: item["relevance_score"], reverse=True)

    verified_matches = [e for e in scored if e.get("verification_status") == "verified"][:top_k]
    unverified_matches = [e for e in scored if e.get("verification_status") != "verified"][:top_k]
    top_overall = scored[0] if scored else None
    top_is_unverified = bool(top_overall and top_overall.get("verification_status") != "verified")

    # For emergency/medical requests, include verified emergency/medical entries immediately if top search missed them
    emergency_entries: List[Dict[str, Any]] = []
    if is_emergency:
        emergency_entries = [
            e
            for e in kb_entries
            if e.get("category") in ("Emergency Services", "Medical Camps")
            and e.get("verification_status") == "verified"
        ][:3]
        if not emergency_entries:
            emergency_entries = [
                e
                for e in kb_entries
                if e.get("category") in ("Emergency Services", "Medical Camps")
            ][:2]

    return {
        "identified_category": query_category,
        "is_emergency": is_emergency,
        "verified_matches": verified_matches,
        "unverified_matches": unverified_matches,
        "top_is_unverified": top_is_unverified,
        "emergency_entries": emergency_entries,
        "top_score": scored[0]["relevance_score"] if scored else 0.0,
    }
