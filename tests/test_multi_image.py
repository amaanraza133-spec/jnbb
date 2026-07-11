"""
Verify Nano Banana can accept TWO images (user photo + style reference photo)
and apply the reference's style onto the user's photo.
This unlocks the admin "add new style with a reference photo" flow.
"""
import asyncio
import base64
import os
import sys
from io import BytesIO
from pathlib import Path

from dotenv import load_dotenv
from PIL import Image

load_dotenv(Path(__file__).resolve().parents[1] / "backend" / ".env")

from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent  # noqa

API_KEY = os.getenv("EMERGENT_LLM_KEY")
MODEL = "gemini-3.1-flash-image-preview"
OUT = Path("/app/tests/poc_outputs")
OUT.mkdir(exist_ok=True, parents=True)

SYSTEM = (
    "You are a professional photo editor and virtual beauty stylist. "
    "You will receive two images: the FIRST is the subject (person) whose photo needs to be edited. "
    "The SECOND is a STYLE REFERENCE image showing the target look. "
    "Apply the visual style (hair color, hairstyle, nails, beard, or makeup) from the reference "
    "onto the subject. PRESERVE the subject's face, identity, skin tone, expression, clothing, and background. "
    "Return a single photorealistic edited photograph of the subject."
)


def b64(p: Path) -> str:
    return base64.b64encode(p.read_bytes()).decode("utf-8")


async def run():
    subject = Path("/app/tests/assets/woman_portrait.jpg")
    # Use one of the POC outputs as a "reference style" — the red bleach hair
    # from POC1 acts as a target look reference (would normally be an admin upload).
    reference = Path("/app/tests/poc_outputs/1_hair_color_red_bleach.png")
    if not reference.exists():
        print("Reference not found — run test_core.py first")
        sys.exit(1)

    # Create a DIFFERENT test: apply the beard reference to a new photo would need a different subject.
    # Simplest test: pass 2 images with different styles to confirm the multi-image API works.
    chat = LlmChat(api_key=API_KEY, session_id="poc-multi-image", system_message=SYSTEM)
    chat.with_model("gemini", MODEL).with_params(modalities=["image", "text"])

    prompt = (
        "The FIRST image is the subject. The SECOND image is the STYLE REFERENCE. "
        "Take the hair color and hairstyle shown in the reference image and apply it exactly "
        "to the subject. Do not alter the subject's face, skin, clothing or background."
    )
    msg = UserMessage(
        text=prompt,
        file_contents=[ImageContent(b64(subject)), ImageContent(b64(reference))],
    )
    text, images = await chat.send_message_multimodal_response(msg)
    if not images:
        print(f"[FAIL] No image returned. Text: {str(text)[:200]}")
        sys.exit(1)
    img_bytes = base64.b64decode(images[0]["data"])
    Image.open(BytesIO(img_bytes)).verify()
    out = OUT / "6_multi_image_reference.png"
    out.write_bytes(img_bytes)
    print(f"[PASS] Multi-image reference works. Saved -> {out} ({len(img_bytes)//1024} KB)")


if __name__ == "__main__":
    asyncio.run(run())
