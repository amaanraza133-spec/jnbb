"""Salon directory endpoints."""
from fastapi import APIRouter, HTTPException, Query

from db import salons

router = APIRouter(tags=["salons"])


@router.get("/salons")
async def list_salons(
    city: str | None = Query(default=None),
    service_category: str | None = Query(default=None),
    search: str | None = Query(default=None),
):
    q: dict = {}
    if city:
        q["city"] = {"$regex": f"^{city}$", "$options": "i"}
    if service_category:
        q["services.category"] = service_category
    if search:
        q["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"tagline": {"$regex": search, "$options": "i"}},
            {"city": {"$regex": search, "$options": "i"}},
        ]
    docs = await salons.find(q, {"_id": 0}).sort("rating", -1).to_list(200)
    return docs


@router.get("/salons/cities")
async def list_cities():
    cities = await salons.distinct("city")
    return sorted([c for c in cities if c])


@router.get("/salons/{salon_id}")
async def get_salon(salon_id: str):
    doc = await salons.find_one({"id": salon_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Salon not found")
    return doc
