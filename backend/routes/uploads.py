"""Photo upload endpoints."""
import os
import uuid
from pathlib import Path

from fastapi import APIRouter, File, Header, HTTPException, UploadFile

from db import photos
from models import Photo

router = APIRouter(tags=["uploads"])

UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True, parents=True)

ALLOWED_MIMES = {"image/jpeg", "image/jpg", "image/png", "image/webp", "image/heic"}
MAX_BYTES = 15 * 1024 * 1024  # 15 MB


def _get_session_id(x_session_id: str | None) -> str:
    if x_session_id and len(x_session_id) >= 6:
        return x_session_id
    return f"anon-{uuid.uuid4()}"


@router.post("/upload")
async def upload_photo(
    file: UploadFile = File(...),
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if file.content_type not in ALLOWED_MIMES:
        raise HTTPException(status_code=400, detail=f"Unsupported image type: {file.content_type}")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="Image too large (max 15MB).")

    ext = (file.filename.rsplit(".", 1)[-1] if "." in (file.filename or "") else "jpg").lower()
    if ext not in {"jpg", "jpeg", "png", "webp", "heic"}:
        ext = "jpg"
    stored_name = f"photo_{uuid.uuid4().hex}.{ext}"
    out_path = UPLOADS_DIR / stored_name
    out_path.write_bytes(data)

    session_id = _get_session_id(x_session_id)
    photo = Photo(
        session_id=session_id,
        filename=stored_name,
        url=f"/api/uploads/{stored_name}",
        original_name=file.filename,
        mime=file.content_type,
    )
    await photos.insert_one(photo.model_dump())
    return photo.model_dump()


@router.get("/photos/{photo_id}")
async def get_photo(photo_id: str):
    doc = await photos.find_one({"id": photo_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Photo not found")
    return doc
