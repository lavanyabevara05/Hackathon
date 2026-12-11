"""Conversation & assistant request schemas."""

from __future__ import annotations

from typing import Optional
from pydantic import BaseModel, Field


class TextAssistantRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=2000)
    language_hint: Optional[str] = Field(default=None, description="Optional diagnostic hint only; auto-detection runs first")
