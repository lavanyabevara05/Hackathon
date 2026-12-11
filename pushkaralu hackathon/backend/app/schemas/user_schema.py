"""User and volunteer management schemas."""

from __future__ import annotations

from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class VolunteerCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=60)
    password: str = Field(..., min_length=6, max_length=128)
    phone: Optional[str] = Field(default=None, max_length=30)
    assigned_location: Optional[str] = Field(default=None, max_length=150)
    is_active: bool = True


class VolunteerUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    email: Optional[EmailStr] = None
    username: Optional[str] = Field(default=None, min_length=3, max_length=60)
    phone: Optional[str] = Field(default=None, max_length=30)
    assigned_location: Optional[str] = Field(default=None, max_length=150)
    is_active: Optional[bool] = None


class ResetPasswordRequest(BaseModel):
    new_password: str = Field(..., min_length=6, max_length=128)


class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=30)
    assigned_location: Optional[str] = Field(default=None, max_length=150)
