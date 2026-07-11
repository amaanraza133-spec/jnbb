"""User session gallery — saved looks."""
from pathlib import Path

from fastapi import APIRouter, Header, HTTPException

from db import looks

router = APIRouter(tags=["looks"])
UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"


@router.get("/looks")
async def list_looks(
    saved_only: bool = True,
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if not x_session_id:
        return []
    q = {"session_id": x_session_id}
    if saved_only:
        q["saved"] = True
    docs = await looks.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@router.post("/looks/{look_id}/save")
async def save_look(
    look_id: str,
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-Id header required")
    doc = await looks.find_one({"id": look_id, "session_id": x_session_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Look not found for this session")
    await looks.update_one({"id": look_id}, {"$set": {"saved": True}})
    doc["saved"] = True
    return doc


@router.delete("/looks/{look_id}")
async def delete_look(
    look_id: str,
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-Id header required")
    doc = await looks.find_one({"id": look_id, "session_id": x_session_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Look not found")
    # remove file
    fp = UPLOADS_DIR / doc.get("generated_filename", "")
    try:
        if fp.exists():
            fp.unlink()
    except Exception:
        pass
    await looks.delete_one({"id": look_id})
    return {"ok": True, "id": look_id}
