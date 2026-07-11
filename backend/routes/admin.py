"""Admin endpoints for managing presets and salons.

Protected by a simple passcode via `X-Admin-Passcode` header.
Set ADMIN_PASSCODE in backend/.env. If unset, defaults to "olan-admin".
"""
import os
import uuid
from pathlib import Path

from fastapi import APIRouter, File, Form, Header, HTTPException, UploadFile

from db import presets, salons
from models import (
    Salon,
    SalonCreate,
    SalonUpdate,
    StylePreset,
    StylePresetCreate,
    StylePresetUpdate,
)
from prompt_builder import CATEGORY_LABELS

router = APIRouter(tags=["admin"])
UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"


def _require_admin(passcode: str | None):
    expected = os.getenv("ADMIN_PASSCODE", "olan-admin")
    if not passcode or passcode != expected:
        raise HTTPException(status_code=401, detail="Invalid admin passcode")


@router.post("/verify")
async def verify_admin(x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode")):
    _require_admin(x_admin_passcode)
    return {"ok": True}


# ─── Uploads for admin (reference/thumbnail images) ────────────────────────
@router.post("/upload-image")
async def admin_upload_image(
    file: UploadFile = File(...),
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    if file.content_type not in {"image/jpeg", "image/jpg", "image/png", "image/webp"}:
        raise HTTPException(status_code=400, detail="Unsupported image type")
    data = await file.read()
    if len(data) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image too large (15MB max)")
    ext = (file.filename.rsplit(".", 1)[-1] if "." in (file.filename or "") else "jpg").lower()
    if ext not in {"jpg", "jpeg", "png", "webp"}:
        ext = "jpg"
    name = f"admin_{uuid.uuid4().hex}.{ext}"
    (UPLOADS_DIR / name).write_bytes(data)
    return {"url": f"/api/uploads/{name}", "filename": name}


# ─── Presets CRUD ──────────────────────────────────────────────────────────
@router.get("/presets")
async def admin_list_presets(
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    docs = await presets.find({}, {"_id": 0}).sort([("category", 1), ("order", 1)]).to_list(2000)
    return docs


@router.post("/presets")
async def admin_create_preset(
    payload: StylePresetCreate,
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    if payload.category not in CATEGORY_LABELS:
        raise HTTPException(status_code=400, detail=f"Unknown category: {payload.category}")

    prompt_text = payload.prompt
    if not prompt_text:
        parts = [f"Style name: {payload.name}"]
        if payload.description:
            parts.append(f"Description: {payload.description}")
        prompt_text = " ".join(parts)

    preset = StylePreset(
        category=payload.category,
        name=payload.name,
        description=payload.description,
        prompt=prompt_text,
        thumbnail_url=payload.thumbnail_url,
        reference_url=payload.reference_url or payload.thumbnail_url,
        badge=payload.badge,
        order=payload.order or 0,
    )
    await presets.insert_one(preset.model_dump())
    return preset.model_dump()


@router.patch("/presets/{preset_id}")
async def admin_update_preset(
    preset_id: str,
    payload: StylePresetUpdate,
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    doc = await presets.find_one({"id": preset_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Preset not found")
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if updates:
        await presets.update_one({"id": preset_id}, {"$set": updates})
    return await presets.find_one({"id": preset_id}, {"_id": 0})


@router.delete("/presets/{preset_id}")
async def admin_delete_preset(
    preset_id: str,
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    result = await presets.delete_one({"id": preset_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Preset not found")
    return {"ok": True, "id": preset_id}


# ─── Salons CRUD ───────────────────────────────────────────────────────────
@router.get("/salons")
async def admin_list_salons(
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    docs = await salons.find({}, {"_id": 0}).sort("name", 1).to_list(1000)
    return docs


@router.post("/salons")
async def admin_create_salon(
    payload: SalonCreate,
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    salon = Salon(**payload.model_dump())
    await salons.insert_one(salon.model_dump())
    return salon.model_dump()


@router.patch("/salons/{salon_id}")
async def admin_update_salon(
    salon_id: str,
    payload: SalonUpdate,
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    doc = await salons.find_one({"id": salon_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Salon not found")
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if updates:
        await salons.update_one({"id": salon_id}, {"$set": updates})
    return await salons.find_one({"id": salon_id}, {"_id": 0})


@router.delete("/salons/{salon_id}")
async def admin_delete_salon(
    salon_id: str,
    x_admin_passcode: str | None = Header(default=None, alias="X-Admin-Passcode"),
):
    _require_admin(x_admin_passcode)
    result = await salons.delete_one({"id": salon_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Salon not found")
    return {"ok": True, "id": salon_id}
