"""Helpdesk, knowledge base, location, and settings schemas."""

from __future__ import annotations

from typing import List, Optional
from pydantic import BaseModel, Field


class EscalateRequest(BaseModel):
    conversation_id: Optional[str] = None
    original_query: str = Field(..., min_length=1, max_length=2000)
    original_transcription: Optional[str] = None
    english_transcription: Optional[str] = None
    detected_language: Optional[str] = None
    original_audio_url: Optional[str] = None
    category: Optional[str] = "General Pushkaralu Information"
    notes: Optional[str] = ""


class TranslateSolutionRequest(BaseModel):
    solution_english: str = Field(..., min_length=2, max_length=4000)


class PublishSolutionRequest(BaseModel):
    solution_english: str = Field(..., min_length=2, max_length=4000)
    solution_native: Optional[str] = Field(default=None, max_length=4000)
    generate_audio: bool = True
    mark_resolved: bool = True


class UpdateTicketStatusRequest(BaseModel):
    status: str = Field(..., pattern="^(pending|in_progress|resolved)$")


class KnowledgeBaseCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    category: str = Field(..., min_length=2, max_length=100)
    description: str = Field(..., min_length=5, max_length=4000)
    location: str = Field(default="", max_length=200)
    address: str = Field(default="", max_length=300)
    nearby_landmark: str = Field(default="", max_length=200)
    timings: str = Field(default="", max_length=200)
    contact_number: str = Field(default="", max_length=100)
    available_facilities: List[str] = Field(default_factory=list)
    relevant_languages: List[str] = Field(default_factory=lambda: ["te", "ta", "en", "hi"])
    verification_status: str = Field(default="unverified", pattern="^(verified|unverified)$")
    is_sample: bool = False
    keywords: List[str] = Field(default_factory=list)


class KnowledgeBaseUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    category: Optional[str] = Field(default=None, min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, min_length=5, max_length=4000)
    location: Optional[str] = None
    address: Optional[str] = None
    nearby_landmark: Optional[str] = None
    timings: Optional[str] = None
    contact_number: Optional[str] = None
    available_facilities: Optional[List[str]] = None
    relevant_languages: Optional[List[str]] = None
    verification_status: Optional[str] = Field(default=None, pattern="^(verified|unverified)$")
    is_sample: Optional[bool] = None
    keywords: Optional[List[str]] = None


class LocationCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    zone: str = Field(..., min_length=2, max_length=120)
    location_type: str = Field(..., min_length=2, max_length=100)
    address: str = Field(default="", max_length=300)
    landmark: str = Field(default="", max_length=200)
    timings: str = Field(default="", max_length=200)
    contact_number: str = Field(default="", max_length=100)
    crowd_status: str = Field(default="normal", pattern="^(low|normal|moderate|high|closed)$")
    is_accessible: bool = True
    verification_status: str = Field(default="unverified", pattern="^(verified|unverified)$")
    is_sample: bool = False


class LocationUpdateRequest(BaseModel):
    name: Optional[str] = None
    zone: Optional[str] = None
    location_type: Optional[str] = None
    address: Optional[str] = None
    landmark: Optional[str] = None
    timings: Optional[str] = None
    contact_number: Optional[str] = None
    crowd_status: Optional[str] = Field(default=None, pattern="^(low|normal|moderate|high|closed)$")
    is_accessible: Optional[bool] = None
    verification_status: Optional[str] = Field(default=None, pattern="^(verified|unverified)$")
    is_sample: Optional[bool] = None


class EmergencyCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    service_type: str = Field(..., min_length=2, max_length=100)
    contact_number: str = Field(..., min_length=2, max_length=120)
    description: str = Field(default="", max_length=2000)
    location: str = Field(default="", max_length=200)
    address: str = Field(default="", max_length=300)
    timings: str = Field(default="24x7", max_length=200)
    verification_status: str = Field(default="unverified", pattern="^(verified|unverified)$")
    is_sample: bool = False


class EmergencyUpdateRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    service_type: Optional[str] = Field(default=None, min_length=2, max_length=100)
    contact_number: Optional[str] = Field(default=None, min_length=2, max_length=120)
    description: Optional[str] = None
    location: Optional[str] = None
    address: Optional[str] = None
    timings: Optional[str] = None
    verification_status: Optional[str] = Field(default=None, pattern="^(verified|unverified)$")
    is_sample: Optional[bool] = None


class AnnouncementRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=3, max_length=2000)


class SettingsUpdateRequest(BaseModel):
    ai_confidence_threshold: Optional[float] = Field(default=None, ge=0.1, le=0.95)
    asr_provider: Optional[str] = None
    translation_provider: Optional[str] = None
    tts_provider: Optional[str] = None
