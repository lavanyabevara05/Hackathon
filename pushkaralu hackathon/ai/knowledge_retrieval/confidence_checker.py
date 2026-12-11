"""Confidence and safety checking for Pushkaralu AI answers."""

from __future__ import annotations

from typing import Any, Dict


def evaluate_confidence(
    retrieval_result: Dict[str, Any],
    language_uncertain: bool = False,
    translation_failed: bool = False,
    threshold: float = 0.35,
) -> Dict[str, Any]:
    """
    Determine whether the AI can answer safely from verified knowledge base entries
    or must flag the query as needing human volunteer assistance.
    """
    if language_uncertain:
        return {
            "confident": False,
            "needs_human": False,
            "ask_repeat": True,
            "confidence_score": 0.0,
            "reason": "Detected language is uncertain; ask pilgrim to repeat or type clearly.",
        }

    if translation_failed:
        return {
            "confident": False,
            "needs_human": True,
            "ask_repeat": False,
            "confidence_score": 0.1,
            "reason": "Translation failed; human volunteer assistance needed.",
        }

    verified = retrieval_result.get("verified_matches") or []
    unverified = retrieval_result.get("unverified_matches") or []

    if retrieval_result.get("top_is_unverified") and unverified:
        return {
            "confident": False,
            "needs_human": True,
            "ask_repeat": False,
            "confidence_score": round(unverified[0]["relevance_score"] * 0.4, 3),
            "reason": "Closest matching knowledge record is unverified/sample; human assistance needed.",
        }

    if not verified:
        if unverified:
            return {
                "confident": False,
                "needs_human": True,
                "ask_repeat": False,
                "confidence_score": round(unverified[0]["relevance_score"] * 0.4, 3),
                "reason": "Only unverified/sample knowledge records matched; human assistance needed.",
            }
        return {
            "confident": False,
            "needs_human": True,
            "ask_repeat": False,
            "confidence_score": 0.0,
            "reason": "No relevant verified information found in knowledge base; human assistance needed.",
        }

    top = verified[0]
    score = float(top.get("relevance_score", 0.0))
    if score < threshold:
        return {
            "confident": False,
            "needs_human": True,
            "ask_repeat": False,
            "confidence_score": score,
            "reason": f"Retrieval confidence ({score:.2f}) below safety threshold ({threshold:.2f}); human assistance needed.",
        }

    return {
        "confident": True,
        "needs_human": False,
        "ask_repeat": False,
        "confidence_score": score,
        "reason": "Verified knowledge base entry matched above safety threshold.",
    }
