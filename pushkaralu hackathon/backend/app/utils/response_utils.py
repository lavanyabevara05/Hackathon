"""Standardized API response formatting utilities."""

from __future__ import annotations

from typing import Any, Dict, List


def clean_doc(doc: Dict[str, Any]) -> Dict[str, Any]:
    if not doc:
        return doc
    copied = dict(doc)
    if "_id" in copied:
        copied["_id"] = str(copied["_id"])
    return copied


def clean_docs(docs: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [clean_doc(d) for d in docs]
