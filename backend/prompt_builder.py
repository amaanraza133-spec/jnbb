"""Prompt engineering for Gemini Nano Banana per style category.

Each category has:
- a system suffix reinforcing single-attribute change + identity preservation
- a template that formats the user's chosen preset (or custom description)
"""
from typing import Optional

CATEGORY_LABELS = {
    "hair_color": "Hair Color",
    "hairstyle": "Hairstyle",
    "nail_polish": "Nail Polish",
    "beard": "Beard",
    "makeup": "Makeup",
}

BASE_SYSTEM = (
    "You are Olan, a professional photo editor and virtual beauty stylist. "
    "You edit portraits and hand photos with photorealistic quality. "
    "You NEVER change the person's facial identity, bone structure, skin tone, eye shape, "
    "eye color, nose, lips, or unique features. You ONLY modify the specific attribute the user asks about. "
    "Backgrounds, clothing, lighting, angle and composition MUST stay the same unless explicitly requested. "
    "Output MUST be a single high-quality edited photograph — no illustration, no cartoon, no text overlay."
)

MULTI_IMAGE_SYSTEM = (
    BASE_SYSTEM
    + " You may receive TWO images: the first is the SUBJECT to edit, the second is a STYLE REFERENCE. "
    "When a reference is provided, replicate its style (color, texture, shape) onto the subject faithfully."
)

# Per-category prompt scaffolding
CATEGORY_INSTRUCTIONS = {
    "hair_color": (
        "Change ONLY the hair color as described below. Keep the exact same hairstyle, "
        "length, parting, and shape. Preserve the face, skin, expression, clothing and background exactly."
    ),
    "hairstyle": (
        "Change ONLY the hairstyle as described below. Keep the natural hair color unless the description "
        "specifies otherwise. Preserve the face, skin, expression, clothing and background exactly."
    ),
    "nail_polish": (
        "Repaint the fingernails as described below. Realistic salon finish, clean cuticles. "
        "Keep the hand pose, skin, sleeve and background exactly the same."
    ),
    "beard": (
        "Add or modify the beard/mustache as described below with natural texture and realistic edges. "
        "Preserve the face shape, eyes, nose, lips, hair, clothing and background exactly."
    ),
    "makeup": (
        "Apply the makeup look described below. Do NOT change facial features, face shape, hair, "
        "clothing or background. Editorial beauty-photograph quality."
    ),
}


def build_prompt(
    category: str,
    preset_name: Optional[str] = None,
    preset_description: Optional[str] = None,
    preset_prompt: Optional[str] = None,
    custom_prompt: Optional[str] = None,
    has_reference_image: bool = False,
) -> str:
    """Build the final text prompt for Nano Banana."""
    category_instruction = CATEGORY_INSTRUCTIONS.get(
        category, "Apply the requested style as described below while preserving identity and background."
    )

    # Priority: explicit preset_prompt > custom_prompt > description > name-only
    style_description = (
        preset_prompt
        or custom_prompt
        or preset_description
        or (f"Style: {preset_name}" if preset_name else "the requested style")
    )

    parts = [category_instruction]

    if has_reference_image:
        parts.append(
            "The SECOND image is a STYLE REFERENCE. Match its visual style (color, shape, texture) closely."
        )

    parts.append(f"Description: {style_description}")
    parts.append("Return a single photorealistic edited photograph.")
    return "\n\n".join(parts)
