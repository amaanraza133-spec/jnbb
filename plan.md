# Olan — Stylish Partner (MVP) — STATUS

## Product Summary
Virtual try-on + salon marketplace for men and women. Users upload a photo, pick
a style preset across 5 categories (hair color, hairstyle, nail polish, beard,
makeup), get a photorealistic AI-edited image via Gemini Nano Banana, save looks
to a session gallery, and book at partner salons. Admin panel to manage style
presets (photo + optional description) and salons.

## Locked-In Choices
1. Photorealistic AI transformation via Gemini Nano Banana (image-in, image-out)
2. Categories: hair color, hairstyle, nail polish, beard, makeup
3. Marketplace with salon directory + booking flow
4. Emergent Universal LLM Key + `emergentintegrations`
5. No login for V1 — session-based via `X-Session-Id` header
6. **Admin panel** protected by passcode (`ADMIN_PASSCODE`, default `olan-admin`)

## Tech Stack
- Backend: FastAPI + MongoDB (Motor) + emergentintegrations
- Frontend: React + shadcn/ui + Tailwind + framer-motion + sonner
- Model: `gemini-3.1-flash-image-preview` (Nano Banana) via Emergent LLM key

## Phase Status

### Phase 1 — Core POC ✅ COMPLETE (5/5)
Combined test at `/app/tests/test_core.py` — passed on first run.
Outputs saved at `/app/tests/poc_outputs/`:
- ✅ `1_hair_color_red_bleach.png` — vibrant red bleach, identity preserved
- ✅ `2_hairstyle_short_curly_bob.png` — bob cut, same face
- ✅ `3_nail_polish_burgundy_matte.png` — burgundy matte coffin nails
- ✅ `4_beard_full_black.png` — clean-shaven → full beard
- ✅ `5_makeup_smokey_red_lips.png` — smokey eye + red lipstick

### Phase 2 — Full App Build ✅ COMPLETE
Backend (14 files):
- `server.py`, `db.py`, `models.py`, `seed.py`, `prompt_builder.py`, `gemini_client.py`
- `routes/` — health, uploads, presets, generation, looks, salons, bookings, admin
- Seed: **50 presets** (10 per category), **12 partner salons** across 9 cities

Frontend (18 files):
- Landing, Try-On Studio, Gallery, Salons directory, Salon detail, Book, Bookings, Admin
- Components: TopNav, Footer, PhotoUploader, PresetTile, BeforeAfterSlider, GenerationLoader, SalonCard, AppShell
- Session ID auto-generated + persisted in localStorage; admin passcode in sessionStorage

### Phase 2 — Testing ✅ COMPLETE
- **Backend: 38/38 endpoints passed (100%)** — iteration_1.json
- **Frontend: 16/16 user stories passed (100%)** — iteration_2.json

### Phase 3 — Feedback Learning Loop ✅ COMPLETE (15/15 backend tests passed)
Added a like/dislike feedback loop for AI training/tuning:
- **User-facing:** After any generated look (in TryOn Studio + Gallery cards), user
  sees 👍 / 👎 buttons. Clicking opens a dialog with 3–5 predefined tags
  (checkboxes) that differ per sentiment (e.g. "Face still looks like me",
  "Style matches preset", "Face changed", "Unnatural / cartoonish") plus an
  optional free-text description. Resubmission updates the existing feedback
  instead of duplicating.
- **Admin panel:** New "Feedback" tab in `/admin` with:
  - Total / Likes / Dislikes stat cards (plus top-tag counts per sentiment)
  - Filters: by sentiment and by category
  - List of every feedback entry with generated image thumbnail, category,
    preset name, tags, description, session id, timestamp, and a delete action
- **Backend:** `Feedback` model + `db.feedback` collection + endpoints:
  - `GET /api/feedback/options` — tag catalog
  - `POST /api/looks/{id}/feedback` — submit / update (session-scoped)
  - `GET /api/looks/{id}/feedback` — get your own feedback
  - `GET /api/admin/feedback` — admin list with filters
  - `GET /api/admin/feedback/stats` — aggregate stats
  - `DELETE /api/admin/feedback/{id}` — admin delete

## Known Notes for User
1. **⚠️ Emergent LLM key budget exceeded during development.** The `/api/generate`
   endpoint currently returns 502 with "Budget has been exceeded". Once user tops
   up (Profile → Universal Key → Add Balance), all AI generation flows will work
   (POC already proved this end-to-end).
2. Admin passcode is `olan-admin` by default. Change via `ADMIN_PASSCODE` env var.
3. Some Unsplash preset thumbnails in the seed may occasionally 404. The app
   handles these gracefully; user can replace them via Admin → Style Presets.

## Phase 3+ Ideas (Backlog)
- Google OAuth accounts (persistent gallery + bookings across devices)
- Salon side dashboard (accept/reject bookings, upload gallery, define hours)
- Reviews & ratings after bookings
- Face-shape-based recommendations
- Social sharing with watermarked look card
- Stripe deposits / payment on booking
