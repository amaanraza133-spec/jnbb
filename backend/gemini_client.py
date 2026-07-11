"""Thin wrapper around emergentintegrations LlmChat for Nano Banana image edits."""
import base64
import logging
import os
import uuid
from pathlib import Path
from typing import List, Optional, Tuple

from emergentintegrations.llm.chat import ImageContent, LlmChat, UserMessage

from prompt_builder import BASE_SYSTEM, MULTI_IMAGE_SYSTEM

logger = logging.getLogger("olan.gemini")

MODEL_ID = "gemini-3.1-flash-image-preview"


def _api_key() -> str:
    key = os.getenv("EMERGENT_LLM_KEY")
    if not key:
        raise RuntimeError("EMERGENT_LLM_KEY missing in environment")
    return key


def _b64_from_path(path: Path) -> str:
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


async def generate_edited_image(
    subject_path: Path,
    prompt: str,
    reference_path: Optional[Path] = None,
    session_id: Optional[str] = None,
) -> Tuple[bytes, str]:
    """Call Nano Banana with subject image (and optional reference) + prompt.

    Returns (image_bytes, mime_type).
    Raises on failure.
    """
    api_key = _api_key()
    sid = session_id or f"olan-{uuid.uuid4()}"

    system_msg = MULTI_IMAGE_SYSTEM if reference_path else BASE_SYSTEM

    chat = LlmChat(api_key=api_key, session_id=sid, system_message=system_msg)
    chat.with_model("gemini", MODEL_ID).with_params(modalities=["image", "text"])

    file_contents: List[ImageContent] = [ImageContent(_b64_from_path(subject_path))]
    if reference_path and reference_path.exists():
        file_contents.append(ImageContent(_b64_from_path(reference_path)))

    msg = UserMessage(text=prompt, file_contents=file_contents)
    text, images = await chat.send_message_multimodal_response(msg)

    if not images:
        raise RuntimeError(f"No image returned from Nano Banana. Text: {str(text)[:200]}")

    img = images[0]
    img_bytes = base64.b64decode(img["data"])
    mime = img.get("mime_type", "image/png")
    return img_bytes, mime
