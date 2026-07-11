"""Style preset endpoints (public read)."""
from fastapi import APIRouter, HTTPException

from db import presets
from prompt_builder import CATEGORY_LABELS

router = APIRouter(tags=["presets"])


@router.get("/categories")
async def list_categories():
    return [
        {"id": key, "label": label}
        for key, label in CATEGORY_LABELS.items()
    ]


@router.get("/styles/{category}")
async def list_styles(category: str):
    if category not in CATEGORY_LABELS:
        raise HTTPException(status_code=400, detail=f"Unknown category: {category}")
    docs = await presets.find({"category": category}, {"_id": 0}).sort("order", 1).to_list(200)
    return docs


@router.get("/styles")
async def list_all_styles():
    docs = await presets.find({}, {"_id": 0}).sort([("category", 1), ("order", 1)]).to_list(1000)
    return docs
