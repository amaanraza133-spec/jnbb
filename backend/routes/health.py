from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/")
async def root():
    return {"app": "Olan API", "version": "0.1.0", "status": "ok"}


@router.get("/health")
async def health():
    return {"status": "healthy"}
