"""Feedback (learning signal) endpoints."""
import uuid

from fastapi import APIRouter, Header, HTTPException

from db import feedback, looks
from models import FEEDBACK_TAGS, FEEDBACK_TAG_LABELS, Feedback, FeedbackCreate

router = APIRouter(tags=["feedback"])


@router.get("/feedback/options")
async def feedback_options():
    """Return the tag options + labels for the frontend feedback dialog."""
    return {
        "like": [
            {"id": t, "label": FEEDBACK_TAG_LABELS.get(t, t)} for t in FEEDBACK_TAGS["like"]
        ],
        "dislike": [
            {"id": t, "label": FEEDBACK_TAG_LABELS.get(t, t)} for t in FEEDBACK_TAGS["dislike"]
        ],
    }


@router.post("/looks/{look_id}/feedback")
async def submit_feedback(
    look_id: str,
    payload: FeedbackCreate,
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-Id header required")
    if payload.sentiment not in {"like", "dislike"}:
        raise HTTPException(status_code=400, detail="sentiment must be 'like' or 'dislike'")

    # Validate tags against the allowed set for the sentiment
    allowed = set(FEEDBACK_TAGS[payload.sentiment])
    invalid = [t for t in (payload.tags or []) if t not in allowed]
    if invalid:
        raise HTTPException(status_code=400, detail=f"Invalid tag(s): {invalid}")

    look = await looks.find_one({"id": look_id}, {"_id": 0})
    if not look:
        raise HTTPException(status_code=404, detail="Look not found")

    existing = await feedback.find_one({"look_id": look_id, "session_id": x_session_id}, {"_id": 0})
    fb = Feedback(
        id=existing["id"] if existing else str(uuid.uuid4()),
        session_id=x_session_id,
        look_id=look_id,
        sentiment=payload.sentiment,
        tags=payload.tags or [],
        description=(payload.description or "").strip() or None,
        category=look.get("category"),
        preset_id=look.get("preset_id"),
        preset_name=look.get("preset_name"),
        generated_url=look.get("generated_url"),
        source_photo_url=look.get("source_photo_url"),
        prompt_used=look.get("prompt_used"),
    )
    result = fb.model_dump()

    if existing:
        await feedback.update_one({"id": existing["id"]}, {"$set": result})
    else:
        # Copy so insert_one can't mutate the returned dict
        await feedback.insert_one(dict(result))
    return result


@router.get("/looks/{look_id}/feedback")
async def get_my_feedback(
    look_id: str,
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if not x_session_id:
        return None
    doc = await feedback.find_one({"look_id": look_id, "session_id": x_session_id}, {"_id": 0})
    return doc
