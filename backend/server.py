"""
Olan — AI Virtual Try-On + Salon Marketplace
FastAPI backend entrypoint.
"""
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

UPLOADS_DIR = ROOT_DIR / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True, parents=True)

from db import client, db  # noqa: E402
from routes import register_routes  # noqa: E402
from seed import seed_if_empty  # noqa: E402

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("olan")

app = FastAPI(title="Olan API", version="0.1.0")

register_routes(app)

# Serve uploaded/generated images. Note: mounted under /api so it
# passes through the Kubernetes ingress that routes /api/* to backend.
app.mount("/api/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _startup():
    logger.info("Olan API starting up…")
    await seed_if_empty(db)
    logger.info("Olan API ready.")


@app.on_event("shutdown")
async def _shutdown():
    client.close()
