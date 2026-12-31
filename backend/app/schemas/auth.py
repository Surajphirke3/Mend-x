from __future__ import annotations

import uuid
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.models.user import UserRole


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


class UserResponse(BaseModel):
    id: uuid.UUID
    email: EmailStr
    role: UserRole
    full_name: Optional[str]
    is_active: bool
    waiting: bool = False

    model_config = {"from_attributes": True}


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=100)
    full_name: str = Field(min_length=1, max_length=255)
    role: UserRole = UserRole.technician


class SignupRequest(BaseModel):
    """Public sign-up. The account cannot be used until an admin approves it."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=100)
    full_name: str = Field(min_length=1, max_length=255)
    role: Literal["technician", "admin"] = "technician"

    @field_validator("full_name", mode="before")
    @classmethod
    def trim_name(cls, v: object) -> object:
        return v.strip() if isinstance(v, str) else v
