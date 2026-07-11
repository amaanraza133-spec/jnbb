"""Booking endpoints (session-scoped)."""
from fastapi import APIRouter, Header, HTTPException

from db import bookings, looks, salons
from models import Booking, BookingCreate

router = APIRouter(tags=["bookings"])


@router.post("/bookings")
async def create_booking(
    payload: BookingCreate,
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-Id header required")

    salon = await salons.find_one({"id": payload.salon_id}, {"_id": 0})
    if not salon:
        raise HTTPException(status_code=404, detail="Salon not found")

    svc = next((s for s in salon.get("services", []) if s["name"] == payload.service_name), None)
    if not svc:
        raise HTTPException(status_code=400, detail="Service not offered by this salon")

    look_thumb = None
    if payload.look_id:
        look = await looks.find_one({"id": payload.look_id}, {"_id": 0})
        if look:
            look_thumb = look.get("generated_url")

    booking = Booking(
        session_id=x_session_id,
        salon_id=salon["id"],
        salon_name=salon["name"],
        service_name=svc["name"],
        service_price=svc["price"],
        service_duration_min=svc["duration_min"],
        customer_name=payload.customer_name,
        customer_phone=payload.customer_phone,
        date=payload.date,
        time=payload.time,
        notes=payload.notes,
        look_id=payload.look_id,
        look_thumbnail_url=look_thumb,
        status="pending",
    )
    await bookings.insert_one(booking.model_dump())
    return booking.model_dump()


@router.get("/bookings")
async def list_bookings(
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if not x_session_id:
        return []
    docs = await bookings.find({"session_id": x_session_id}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


@router.delete("/bookings/{booking_id}")
async def cancel_booking(
    booking_id: str,
    x_session_id: str | None = Header(default=None, alias="X-Session-Id"),
):
    if not x_session_id:
        raise HTTPException(status_code=400, detail="X-Session-Id header required")
    result = await bookings.update_one(
        {"id": booking_id, "session_id": x_session_id},
        {"$set": {"status": "cancelled"}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    doc = await bookings.find_one({"id": booking_id}, {"_id": 0})
    return doc
