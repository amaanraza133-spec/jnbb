"""Seed initial style presets and partner salons if DB is empty."""
import logging

from models import Salon, SalonService, StylePreset

logger = logging.getLogger("olan.seed")

# ─── Style Presets ─────────────────────────────────────────────────────────────
HAIR_COLOR_PRESETS = [
    ("Red Bleach", "Vibrant cherry-red with copper tips", "Trending",
     "https://images.unsplash.com/photo-1560869713-7d0954430a44?w=400&auto=format&fit=crop&q=80"),
    ("Platinum Blonde", "Icy platinum blonde with cool silver tone, salon-quality gloss", "Pro",
     "https://images.unsplash.com/photo-1595475207225-428b62bda831?w=400&auto=format&fit=crop&q=80"),
    ("Honey Balayage", "Warm honey-blonde hand-painted balayage from mid-lengths", None,
     "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&auto=format&fit=crop&q=80"),
    ("Ash Brown", "Cool ash-brown all over with a matte finish", None,
     "https://images.unsplash.com/photo-1521146250888-2adba0ce3f45?w=400&auto=format&fit=crop&q=80"),
    ("Copper Ginger", "Rich copper ginger with subtle highlights", "New",
     "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=400&auto=format&fit=crop&q=80"),
    ("Jet Black Gloss", "Deep jet-black with high-shine gloss", None,
     "https://images.unsplash.com/photo-1618375569909-3c8616cf7733?w=400&auto=format&fit=crop&q=80"),
    ("Pastel Pink Highlights", "Soft pastel pink face-framing highlights on dark base", "Trending",
     "https://images.unsplash.com/photo-1595475207225-428b62bda831?w=400&auto=format&fit=crop&q=80"),
    ("Chocolate Brown", "Rich chocolate-brown with warm caramel undertones", None,
     "https://images.unsplash.com/photo-1508898578281-774ac4893a0f?w=400&auto=format&fit=crop&q=80"),
    ("Silver Gray", "Sleek silver-gray metallic finish", "Pro",
     "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&auto=format&fit=crop&q=80"),
    ("Ombre Sunset", "Ombre from dark root to warm sunset copper-blonde tips", None,
     "https://images.unsplash.com/photo-1516195851888-6f1a981a862e?w=400&auto=format&fit=crop&q=80"),
]

HAIRSTYLE_PRESETS = [
    ("Short Curly Bob", "Chin-length bob with bouncy natural curls", "Trending",
     "https://images.unsplash.com/photo-1595475207225-428b62bda831?w=400&auto=format&fit=crop&q=80"),
    ("Sleek Long Straight", "Sleek, glossy long straight hair with center parting", None,
     "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=400&auto=format&fit=crop&q=80"),
    ("Wavy Layers", "Shoulder-length hair with soft wavy layers and face-framing pieces", None,
     "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&auto=format&fit=crop&q=80"),
    ("Pixie Cut", "Short textured pixie cut with side-swept fringe", "Pro",
     "https://images.unsplash.com/photo-1495603889488-42d1d66e5523?w=400&auto=format&fit=crop&q=80"),
    ("Blunt Fringe", "Long straight hair with a blunt-cut fringe across the forehead", None,
     "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&auto=format&fit=crop&q=80"),
    ("Beach Waves", "Effortless beach waves, natural volume, tousled", "Trending",
     "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=400&auto=format&fit=crop&q=80"),
    ("Buzz Cut", "Clean short buzz cut, uniform length across the head", None,
     "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&auto=format&fit=crop&q=80"),
    ("Modern Fade", "Sharp modern skin fade on the sides with textured top", "New",
     "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&auto=format&fit=crop&q=80"),
    ("Slicked Back", "Slicked-back polished style with light hold", None,
     "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&auto=format&fit=crop&q=80"),
    ("Curtain Bangs", "Long hair with soft parted curtain bangs framing the face", "Trending",
     "https://images.unsplash.com/photo-1526413232644-8a40f03cc03b?w=400&auto=format&fit=crop&q=80"),
]

NAIL_PRESETS = [
    ("Matte Burgundy Coffin", "Deep matte burgundy nail polish in coffin shape", "Trending",
     "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&auto=format&fit=crop&q=80"),
    ("Classic French Tip", "Classic French manicure: nude base with clean white tips, almond shape", None,
     "https://images.unsplash.com/photo-1604654894686-83f7a5b8dfba?w=400&auto=format&fit=crop&q=80"),
    ("Glossy Cherry Red", "Bright glossy cherry-red polish, square shape", None,
     "https://images.unsplash.com/photo-1605803074387-30de4308c800?w=400&auto=format&fit=crop&q=80"),
    ("Chrome Silver", "Reflective chrome silver mirror finish, oval shape", "Pro",
     "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=400&auto=format&fit=crop&q=80"),
    ("Nude Pink", "Soft nude-pink milky polish, natural short length", None,
     "https://images.unsplash.com/photo-1607779097040-26e80aa4576b?w=400&auto=format&fit=crop&q=80"),
    ("Black Glossy", "High-gloss jet black polish, medium almond shape", None,
     "https://images.unsplash.com/photo-1604654894686-83f7a5b8dfba?w=400&auto=format&fit=crop&q=80"),
    ("Sparkle Gold", "Champagne gold with fine glitter shimmer", "New",
     "https://images.unsplash.com/photo-1607779097040-26e80aa4576b?w=400&auto=format&fit=crop&q=80"),
    ("Pastel Lilac", "Muted pastel lilac cream finish", None,
     "https://images.unsplash.com/photo-1604654894686-83f7a5b8dfba?w=400&auto=format&fit=crop&q=80"),
    ("Ocean Blue", "Deep ocean-blue jelly finish, coffin shape", None,
     "https://images.unsplash.com/photo-1607779097040-26e80aa4576b?w=400&auto=format&fit=crop&q=80"),
    ("Marble Art", "White base with delicate gold-veined marble art on accent nails", "Pro",
     "https://images.unsplash.com/photo-1604654894686-83f7a5b8dfba?w=400&auto=format&fit=crop&q=80"),
]

BEARD_PRESETS = [
    ("Full Beard", "Full well-groomed beard with clean fade at the cheek line", "Trending",
     "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80"),
    ("Short Stubble", "Neat short stubble, 3–5 day growth, even coverage", None,
     "https://images.unsplash.com/photo-1531256379416-9f000e90aacc?w=400&auto=format&fit=crop&q=80"),
    ("Goatee", "Clean-lined goatee with connected mustache", None,
     "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80"),
    ("Van Dyke", "Van Dyke: full mustache with pointed chin beard, disconnected", "Pro",
     "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&auto=format&fit=crop&q=80"),
    ("Circle Beard", "Circle beard — mustache and beard connected around the mouth", None,
     "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80"),
    ("Long Full Beard", "Long full beard, groomed and shaped, natural texture", None,
     "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&auto=format&fit=crop&q=80"),
    ("Sharp Line-Up", "Sharp barbershop line-up along cheek and neck with medium beard", "New",
     "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&auto=format&fit=crop&q=80"),
    ("Mustache Only", "Classic well-groomed mustache, clean-shaven cheeks and chin", None,
     "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80"),
    ("Balbo", "Balbo beard — disconnected mustache and shaped chin beard without sideburns", None,
     "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=400&auto=format&fit=crop&q=80"),
    ("Anchor Beard", "Anchor beard shape following the jawline with a pointed chin patch", None,
     "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400&auto=format&fit=crop&q=80"),
]

MAKEUP_PRESETS = [
    ("Bold Smokey Red Lip", "Bold evening: dark smokey eye with red matte lipstick", "Trending",
     "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&auto=format&fit=crop&q=80"),
    ("Natural Glam", "No-makeup makeup: warm bronzer, mascara, nude glossy lip", None,
     "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400&auto=format&fit=crop&q=80"),
    ("Winged Eyeliner Nude Lip", "Sharp black winged eyeliner with nude lipstick", None,
     "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&auto=format&fit=crop&q=80"),
    ("Editorial Bronze", "Editorial bronze glow: highlighted cheekbones, warm shadow, glossy nude lip", "Pro",
     "https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=400&auto=format&fit=crop&q=80"),
    ("Rose Gold Shimmer", "Rose gold shimmer eyeshadow with soft pink blush and gloss", "New",
     "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&auto=format&fit=crop&q=80"),
    ("Berry Lip Simple", "Simple daytime: berry lipstick, defined brows, minimal eyes", None,
     "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400&auto=format&fit=crop&q=80"),
    ("Cut Crease", "Precise cut-crease eyeshadow in warm tones with nude lip", None,
     "https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=400&auto=format&fit=crop&q=80"),
    ("Bridal Soft", "Soft bridal look: rosy cheeks, taupe shadow, pink satin lip", "Trending",
     "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&auto=format&fit=crop&q=80"),
    ("Grunge Smokey", "Grunge dark smokey eye with matte plum lipstick", None,
     "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&auto=format&fit=crop&q=80"),
    ("Fresh Dewy", "Fresh dewy skin, cream blush, glossy lips, fluffy brows", None,
     "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400&auto=format&fit=crop&q=80"),
]

PRESET_MAP = {
    "hair_color": HAIR_COLOR_PRESETS,
    "hairstyle": HAIRSTYLE_PRESETS,
    "nail_polish": NAIL_PRESETS,
    "beard": BEARD_PRESETS,
    "makeup": MAKEUP_PRESETS,
}

# ─── Salons ─────────────────────────────────────────────────────────────────
DEFAULT_SERVICES = [
    SalonService(name="Hair Color / Bleach", category="hair_color", price=90, duration_min=120),
    SalonService(name="Haircut & Style", category="hairstyle", price=55, duration_min=60),
    SalonService(name="Nail Polish & Manicure", category="nail_polish", price=40, duration_min=45),
    SalonService(name="Beard Trim & Shape", category="beard", price=25, duration_min=30),
    SalonService(name="Makeup Session", category="makeup", price=75, duration_min=60),
]

DEFAULT_HOURS = {
    "mon": "09:00 - 19:00",
    "tue": "09:00 - 19:00",
    "wed": "09:00 - 19:00",
    "thu": "09:00 - 20:00",
    "fri": "09:00 - 21:00",
    "sat": "10:00 - 20:00",
    "sun": "10:00 - 17:00",
}

SALONS_SEED = [
    {
        "name": "Studio Meraki", "city": "New York", "address": "128 Bleecker St, Manhattan",
        "tagline": "Editorial-grade cuts and color — for anyone.",
        "description": "A quiet, light-filled studio focused on precision cuts, expert color and modern beards.",
        "phone": "+1 (212) 555-0134", "email": "hello@studiomeraki.co",
        "rating": 4.9, "reviews_count": 214,
        "cover_url": "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&auto=format&fit=crop&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1662039352486-aeca40b40c39?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1637777269308-6a072f24e8a4?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800&auto=format&fit=crop&q=80",
        ],
    },
    {
        "name": "Copper & Co.", "city": "New York", "address": "55 W 26th St, Manhattan",
        "tagline": "Warm, expressive color specialists.",
        "description": "Home of copper, balayage and creative reds. Colorists trained in modern editorial techniques.",
        "phone": "+1 (212) 555-0170", "email": "team@copperandco.nyc",
        "rating": 4.8, "reviews_count": 187,
        "cover_url": "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=1200&auto=format&fit=crop&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800&auto=format&fit=crop&q=80",
        ],
    },
    {
        "name": "House of Fade", "city": "Los Angeles", "address": "9028 Sunset Blvd",
        "tagline": "Precision barbering — fades, beards, style.",
        "description": "Modern barbershop with a design-first attitude. Sharp fades, tailored beards, classic cuts.",
        "phone": "+1 (310) 555-0198", "email": "info@houseoffade.la",
        "rating": 4.9, "reviews_count": 342,
        "cover_url": "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1200&auto=format&fit=crop&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&auto=format&fit=crop&q=80",
            "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&auto=format&fit=crop&q=80",
        ],
    },
    {
        "name": "Lumen Beauty Lab", "city": "Los Angeles", "address": "612 Melrose Ave",
        "tagline": "Modern beauty. Precise makeup.",
        "description": "A modern beauty lab focused on skin-first makeup, bridal and editorial looks.",
        "phone": "+1 (310) 555-0142", "email": "hello@lumenlab.la",
        "rating": 4.8, "reviews_count": 156,
        "cover_url": "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=1200&auto=format&fit=crop&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop&q=80",
        ],
    },
    {
        "name": "Nailhaus Atelier", "city": "Chicago", "address": "401 N Wells St",
        "tagline": "Nail art as design.",
        "description": "Boutique nail studio specializing in custom nail art, gel and structured manicures.",
        "phone": "+1 (312) 555-0111", "email": "studio@nailhaus.co",
        "rating": 4.7, "reviews_count": 128,
        "cover_url": "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=1200&auto=format&fit=crop&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1607779097040-26e80aa4576b?w=800&auto=format&fit=crop&q=80",
        ],
    },
    {
        "name": "North & Nine", "city": "Chicago", "address": "1502 N Damen Ave",
        "tagline": "Full-service salon — cuts, color, nails, brows.",
        "description": "Neighborhood full-service salon focused on effortless everyday looks.",
        "phone": "+1 (312) 555-0127", "email": "hi@northnine.co",
        "rating": 4.6, "reviews_count": 92,
        "cover_url": "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=1200&auto=format&fit=crop&q=80",
        "gallery": [],
    },
    {
        "name": "Atelier Noir", "city": "Paris", "address": "22 rue de Sévigné, 75004",
        "tagline": "Parisian craft. Editorial style.",
        "description": "Parisian atelier blending classic craft with editorial modernity. Bespoke color and cuts.",
        "phone": "+33 1 55 55 01 22", "email": "contact@atelier-noir.fr",
        "rating": 4.9, "reviews_count": 265,
        "cover_url": "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=1200&auto=format&fit=crop&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=800&auto=format&fit=crop&q=80",
        ],
    },
    {
        "name": "Kova Studio", "city": "London", "address": "18 Redchurch St, Shoreditch",
        "tagline": "Considered cuts + expressive color.",
        "description": "Independent studio in Shoreditch known for scandi-inspired cuts and bold, thoughtful color.",
        "phone": "+44 20 7946 0134", "email": "hello@kova.studio",
        "rating": 4.8, "reviews_count": 201,
        "cover_url": "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=1200&auto=format&fit=crop&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1516195851888-6f1a981a862e?w=800&auto=format&fit=crop&q=80",
        ],
    },
    {
        "name": "Field & Fable", "city": "Austin", "address": "1418 S Congress Ave",
        "tagline": "A calm, craft-forward salon.",
        "description": "Warm, plant-filled space focused on natural cuts, low-tox color, and confidence.",
        "phone": "+1 (512) 555-0139", "email": "hi@fieldandfable.co",
        "rating": 4.7, "reviews_count": 138,
        "cover_url": "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=1200&auto=format&fit=crop&q=80",
        "gallery": [],
    },
    {
        "name": "Bureau of Barber", "city": "Austin", "address": "600 W 6th St",
        "tagline": "Modern barbering, without the noise.",
        "description": "A minimal, quiet barbershop for men and women who want considered cuts and clean fades.",
        "phone": "+1 (512) 555-0145", "email": "info@bureauofbarber.com",
        "rating": 4.8, "reviews_count": 176,
        "cover_url": "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&auto=format&fit=crop&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&auto=format&fit=crop&q=80",
        ],
    },
    {
        "name": "Casa de Estilo", "city": "Miami", "address": "301 NW 25th St, Wynwood",
        "tagline": "Bold color, bold looks, all welcome.",
        "description": "Bright, joyful salon in Wynwood — known for vivid color, coffin nails, and confident cuts.",
        "phone": "+1 (305) 555-0113", "email": "hola@casadeestilo.co",
        "rating": 4.7, "reviews_count": 122,
        "cover_url": "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?w=1200&auto=format&fit=crop&q=80",
        "gallery": [],
    },
    {
        "name": "North Line Salon", "city": "Seattle", "address": "1215 12th Ave, Capitol Hill",
        "tagline": "Northwest calm. Sharp craft.",
        "description": "Small, senior-stylist salon focused on precision cuts and low-maintenance color.",
        "phone": "+1 (206) 555-0166", "email": "hello@northline.salon",
        "rating": 4.6, "reviews_count": 84,
        "cover_url": "https://images.unsplash.com/photo-1662039352486-aeca40b40c39?w=1200&auto=format&fit=crop&q=80",
        "gallery": [],
    },
]


async def seed_if_empty(db) -> None:
    presets = db.presets
    salons = db.salons

    if await presets.count_documents({}) == 0:
        logger.info("Seeding style presets…")
        docs = []
        for category, items in PRESET_MAP.items():
            for i, (name, desc, badge, thumb) in enumerate(items):
                p = StylePreset(
                    category=category,
                    name=name,
                    description=desc,
                    prompt=f"{desc}. Style name: {name}.",
                    thumbnail_url=thumb,
                    badge=badge,
                    order=i,
                )
                docs.append(p.model_dump())
        if docs:
            await presets.insert_many(docs)
        logger.info("Seeded %d presets", len(docs))

    if await salons.count_documents({}) == 0:
        logger.info("Seeding salons…")
        salon_docs = []
        for s in SALONS_SEED:
            salon = Salon(**s, services=[svc.model_copy() for svc in DEFAULT_SERVICES], hours=DEFAULT_HOURS)
            salon_docs.append(salon.model_dump())
        if salon_docs:
            await salons.insert_many(salon_docs)
        logger.info("Seeded %d salons", len(salon_docs))
