"""
POC: Prove Gemini Nano Banana (gemini-3.1-flash-image-preview) can transform
user photos across ALL 5 style categories with identity preservation.

Categories tested:
  1. Hair color change (woman) -> "red bleach"
  2. Hairstyle change (woman) -> "short curly bob"
  3. Nail polish change (hand) -> "matte deep burgundy coffin shape"
  4. Beard style (man)      -> "full black well-groomed beard"
  5. Makeup look (woman)    -> "bold smokey eye + red lipstick"

Success criteria: each generation returns non-empty image bytes that decode
as a valid JPEG/PNG and is saved to /app/tests/poc_outputs/.
"""
import asyncio
import base64
import os
import sys
from io import BytesIO
from pathlib import Path

from dotenv import load_dotenv
from PIL import Image

# Load env from backend
BACKEND_ENV = Path(__file__).resolve().parents[1] / "backend" / ".env"
load_dotenv(BACKEND_ENV)

from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent  # noqa: E402

ASSETS_DIR = Path("/app/tests/assets")
OUTPUT_DIR = Path("/app/tests/poc_outputs")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

API_KEY = os.getenv("EMERGENT_LLM_KEY")
if not API_KEY:
    print("[FATAL] EMERGENT_LLM_KEY not set in backend/.env")
    sys.exit(1)

MODEL_ID = "gemini-3.1-flash-image-preview"

# System prompt used across all edits: emphasize identity preservation +
# targeted single-attribute change + photorealism.
SYSTEM_MESSAGE = (
    "You are a professional photo editor and virtual beauty stylist. "
    "You edit portraits and hand photos with photorealistic quality. "
    "You NEVER change the person's facial identity, bone structure, skin tone, eye shape, "
    "eye color, nose, lips, or unique features. You ONLY modify the specific attribute the user asks about. "
    "Backgrounds, clothing, lighting, angle and composition MUST stay the same unless explicitly requested. "
    "Output MUST be a single high-quality edited photograph — no illustration, no cartoon, no text overlay."
)


def load_image_as_b64(path: Path) -> str:
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


async def edit_image(session_id: str, prompt: str, image_path: Path, out_name: str) -> dict:
    """Run one Nano Banana edit. Returns {'ok': bool, 'out_path': str, 'error': str}."""
    result = {"ok": False, "out_path": "", "error": ""}
    try:
        b64 = load_image_as_b64(image_path)
        chat = LlmChat(
            api_key=API_KEY,
            session_id=session_id,
            system_message=SYSTEM_MESSAGE,
        )
        chat.with_model("gemini", MODEL_ID).with_params(modalities=["image", "text"])

        msg = UserMessage(
            text=prompt,
            file_contents=[ImageContent(b64)],
        )
        text, images = await chat.send_message_multimodal_response(msg)
        if not images:
            result["error"] = f"No images returned. Text: {str(text)[:200]}"
            return result

        img_data = images[0]
        img_bytes = base64.b64decode(img_data["data"])
        # Validate it decodes as an image
        try:
            im = Image.open(BytesIO(img_bytes))
            im.verify()
        except Exception as e:
            result["error"] = f"Invalid image bytes: {e}"
            return result

        out_path = OUTPUT_DIR / out_name
        with open(out_path, "wb") as f:
            f.write(img_bytes)
        result["ok"] = True
        result["out_path"] = str(out_path)
        return result
    except Exception as e:
        result["error"] = f"{type(e).__name__}: {e}"
        return result


TESTS = [
    {
        "name": "1_hair_color_red_bleach",
        "image": ASSETS_DIR / "woman_portrait.jpg",
        "prompt": (
            "Change ONLY the hair color to a vibrant red bleach — bold cherry-red on top "
            "fading to a lighter copper-red at the tips, glossy salon finish. "
            "Keep the exact same hairstyle length, parting, and shape. "
            "Preserve the person's face, skin, eyes, lips, expression, clothing, and background exactly. "
            "Photorealistic output."
        ),
    },
    {
        "name": "2_hairstyle_short_curly_bob",
        "image": ASSETS_DIR / "woman_portrait.jpg",
        "prompt": (
            "Change ONLY the hairstyle to a chin-length short curly bob with bouncy curls. "
            "Keep the natural brown hair color. "
            "Preserve the person's face, skin, eyes, lips, expression, clothing, and background exactly. "
            "Photorealistic salon-quality result."
        ),
    },
    {
        "name": "3_nail_polish_burgundy_matte",
        "image": ASSETS_DIR / "hand_nails.jpg",
        "prompt": (
            "Repaint the fingernails with a deep matte burgundy nail polish, "
            "coffin-shaped tips, clean cuticles, professional salon finish. "
            "Keep the hand pose, skin, sweater, and background exactly the same. "
            "Photorealistic."
        ),
    },
    {
        "name": "4_beard_full_black",
        "image": ASSETS_DIR / "clean_shaven_man.jpg",
        "prompt": (
            "Add a full, well-groomed black beard with a clean fade along the cheek line "
            "and a defined mustache. Keep it medium length and realistic. "
            "Preserve the man's face shape, eyes, nose, lips, hair, clothing and background exactly. "
            "Photorealistic barber-shop quality."
        ),
    },
    {
        "name": "5_makeup_smokey_red_lips",
        "image": ASSETS_DIR / "woman_portrait.jpg",
        "prompt": (
            "Apply a bold evening makeup look: dark smokey eye shadow with subtle shimmer, "
            "sharp black winged eyeliner, defined eyebrows, and a bold matte red lipstick. "
            "Do NOT change facial features, face shape, hair, clothing or background. "
            "Photorealistic beauty-editorial result."
        ),
    },
]


async def main():
    print("=" * 70)
    print("STYLISH PARTNER — Nano Banana POC")
    print(f"Model: {MODEL_ID}")
    print(f"Output dir: {OUTPUT_DIR}")
    print("=" * 70)

    # Validate assets exist
    for t in TESTS:
        if not t["image"].exists():
            print(f"[FATAL] Missing asset: {t['image']}")
            sys.exit(1)

    results = []
    for t in TESTS:
        print(f"\n[Running] {t['name']}")
        print(f"  Input : {t['image'].name}")
        print(f"  Prompt: {t['prompt'][:90]}...")
        out_name = f"{t['name']}.png"
        r = await edit_image(
            session_id=f"poc-{t['name']}",
            prompt=t["prompt"],
            image_path=t["image"],
            out_name=out_name,
        )
        r["name"] = t["name"]
        results.append(r)
        if r["ok"]:
            size_kb = os.path.getsize(r["out_path"]) // 1024
            print(f"  [PASS] Saved -> {r['out_path']} ({size_kb} KB)")
        else:
            print(f"  [FAIL] {r['error']}")

    print("\n" + "=" * 70)
    print("SUMMARY")
    print("=" * 70)
    passed = sum(1 for r in results if r["ok"])
    for r in results:
        status = "PASS" if r["ok"] else "FAIL"
        print(f"  [{status}] {r['name']}")
        if not r["ok"]:
            print(f"         -> {r['error']}")
    print(f"\n {passed}/{len(results)} tests passed")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    exit_code = asyncio.run(main())
    sys.exit(exit_code)
