"""Nano Banana image generation endpoint."""
import logging
import uuid
from pathlib import Path

from fastapi import APIRouter, Header, HTTPException

from db import looks, photos, presets
from gemini_client import generate_edited_image
from models import GenerateRequest, GeneratedLook
from prompt_builder import CATEGORY_LABELS, build_prompt

router = APIRouter(tags=["generation"])
logger = logging.getLogger("olan.generation")

UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"


def _get_session_id(x_session_id: str | None) -> str:
    if x_session_id and len(x_session_id) >= 6:
        return x_session_id
    return f"anon-{uuid.uuid4()}"


@router.post("/generate")
async def generate(
    payload: GenerateRequest,
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if payload.category not in CATEGORY_LABELS:
        raise HTTPException(status_code=400, detail=f"Unknown category: {payload.category}")

    photo_doc = await photos.find_one({"id": payload.photo_id}, {"_id": 0})
    if not photo_doc:
        raise HTTPException(status_code=404, detail="Source photo not found")
    subject_path = UPLOADS_DIR / photo_doc["filename"]
    if not subject_path.exists():
        raise HTTPException(status_code=500, detail="Source photo file missing on disk")

    preset_doc = None
    reference_path = None
    if payload.preset_id:
        preset_doc = await presets.find_one({"id": payload.preset_id}, {"_id": 0})
        if not preset_doc:
            raise HTTPException(status_code=404, detail="Preset not found")
        # If preset has a reference_url pointing to /api/uploads/*, load it as reference image
        ref_url = preset_doc.get("reference_url")
        if ref_url and ref_url.startswith("/api/uploads/"):
            candidate = UPLOADS_DIR / Path(ref_url).name
            if candidate.exists():
                reference_path = candidate

    if not preset_doc and not payload.custom_prompt:
        raise HTTPException(status_code=400, detail="Either preset_id or custom_prompt is required")

    prompt_text = build_prompt(
        category=payload.category,
        preset_name=(preset_doc or {}).get("name"),
        preset_description=(preset_doc or {}).get("description"),
        preset_prompt=(preset_doc or {}).get("prompt"),
        custom_prompt=payload.custom_prompt,
        has_reference_image=bool(reference_path),
    )

    logger.info("Generating for photo=%s category=%s preset=%s ref=%s",
                payload.photo_id, payload.category, payload.preset_id, bool(reference_path))

    try:
        img_bytes, mime = await generate_edited_image(
            subject_path=subject_path,
            prompt=prompt_text,
            reference_path=reference_path,
            session_id=f"gen-{uuid.uuid4()}",
        )
    except Exception as e:
        logger.exception("Generation failed")
        raise HTTPException(status_code=502, detail=f"AI generation failed: {e}")

    ext = "png" if "png" in mime else "jpg"
    out_name = f"look_{uuid.uuid4().hex}.{ext}"
    out_path = UPLOADS_DIR / out_name
    out_path.write_bytes(img_bytes)

    session_id = _get_session_id(x_session_id)
    look = GeneratedLook(
        session_id=session_id,
        source_photo_id=payload.photo_id,
        source_photo_url=photo_doc["url"],
        generated_url=f"/api/uploads/{out_name}",
        generated_filename=out_name,
        category=payload.category,
        preset_id=payload.preset_id,
        preset_name=(preset_doc or {}).get("name"),
        prompt_used=prompt_text,
        saved=False,
    )
    await looks.insert_one(look.model_dump())
    return look.model_dump()
