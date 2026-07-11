"""Pydantic models for Olan API."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field
import uuid


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Photo(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    filename: str  # stored filename in uploads/
    url: str  # public URL served via /api/uploads/{filename}
    original_name: Optional[str] = None
    mime: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)


class StylePreset(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str  # 'hair_color' | 'hairstyle' | 'nail_polish' | 'beard' | 'makeup'
    name: str
    description: Optional[str] = None
    prompt: str  # AI prompt template
    thumbnail_url: str
    reference_url: Optional[str] = None  # optional style reference image (better AI results)
    badge: Optional[str] = None  # 'Trending' | 'New' | 'Pro'
    order: int = 0
    created_at: str = Field(default_factory=now_iso)


class StylePresetCreate(BaseModel):
    category: str
    name: str
    description: Optional[str] = None
    prompt: Optional[str] = None  # if omitted, auto-built from name+description
    thumbnail_url: str
    reference_url: Optional[str] = None
    badge: Optional[str] = None
    order: int = 0


class StylePresetUpdate(BaseModel):
    category: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None
    prompt: Optional[str] = None
    thumbnail_url: Optional[str] = None
    reference_url: Optional[str] = None
    badge: Optional[str] = None
    order: Optional[int] = None


class GeneratedLook(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    source_photo_id: str
    source_photo_url: str
    generated_url: str
    generated_filename: str
    category: str
    preset_id: Optional[str] = None
    preset_name: Optional[str] = None
    prompt_used: str
    saved: bool = False
    created_at: str = Field(default_factory=now_iso)


class GenerateRequest(BaseModel):
    photo_id: str
    category: str
    preset_id: Optional[str] = None
    custom_prompt: Optional[str] = None  # advanced mode


class SalonService(BaseModel):
    name: str
    category: str  # matches preset categories
    price: float
    duration_min: int


class Salon(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    tagline: Optional[str] = None
    description: Optional[str] = None
    city: str
    address: str
    phone: Optional[str] = None
    email: Optional[str] = None
    rating: float = 4.7
    reviews_count: int = 0
    cover_url: str
    gallery: List[str] = Field(default_factory=list)
    services: List[SalonService] = Field(default_factory=list)
    hours: dict = Field(default_factory=dict)  # {mon: '09:00-19:00', ...}
    created_at: str = Field(default_factory=now_iso)


class SalonCreate(BaseModel):
    name: str
    tagline: Optional[str] = None
    description: Optional[str] = None
    city: str
    address: str
    phone: Optional[str] = None
    email: Optional[str] = None
    rating: float = 4.7
    reviews_count: int = 0
    cover_url: str
    gallery: List[str] = Field(default_factory=list)
    services: List[SalonService] = Field(default_factory=list)
    hours: dict = Field(default_factory=dict)


class SalonUpdate(BaseModel):
    name: Optional[str] = None
    tagline: Optional[str] = None
    description: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    rating: Optional[float] = None
    reviews_count: Optional[int] = None
    cover_url: Optional[str] = None
    gallery: Optional[List[str]] = None
    services: Optional[List[SalonService]] = None
    hours: Optional[dict] = None


class Booking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    salon_id: str
    salon_name: str
    service_name: str
    service_price: float
    service_duration_min: int
    customer_name: str
    customer_phone: str
    date: str  # YYYY-MM-DD
    time: str  # HH:MM
    notes: Optional[str] = None
    look_id: Optional[str] = None
    look_thumbnail_url: Optional[str] = None
    status: str = "pending"
    created_at: str = Field(default_factory=now_iso)


class BookingCreate(BaseModel):
    salon_id: str
    service_name: str
    customer_name: str
    customer_phone: str
    date: str
    time: str
    notes: Optional[str] = None
    look_id: Optional[str] = None
