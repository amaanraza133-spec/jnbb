"""Route registration for Olan API."""
from fastapi import FastAPI

from .health import router as health_router
from .uploads import router as uploads_router
from .presets import router as presets_router
from .generation import router as generation_router
from .looks import router as looks_router
from .salons import router as salons_router
from .bookings import router as bookings_router
from .admin import router as admin_router
from .feedback import router as feedback_router


def register_routes(app: FastAPI) -> None:
    app.include_router(health_router, prefix="/api")
    app.include_router(uploads_router, prefix="/api")
    app.include_router(presets_router, prefix="/api")
    app.include_router(generation_router, prefix="/api")
    app.include_router(looks_router, prefix="/api")
    app.include_router(salons_router, prefix="/api")
    app.include_router(bookings_router, prefix="/api")
    app.include_router(feedback_router, prefix="/api")
    app.include_router(admin_router, prefix="/api/admin")
