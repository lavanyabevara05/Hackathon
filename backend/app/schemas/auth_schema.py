"""Authentication Pydantic schemas."""

from __future__ import annotations

from typing import Optional
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=2, description="Email or username")
    password: str = Field(..., min_length=4)


class ForgotPasswordRequest(BaseModel):
    identifier: str = Field(..., min_length=2)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=4)
    new_password: str = Field(..., min_length=6)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict
