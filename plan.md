# plan.md — Stylish Partner (MVP)

## 1) Objectives
- Prove the **core workflow** works: upload photo + select preset → **Gemini Nano Banana** returns an **identity-preserving, photorealistic** edit for **all 5 categories**.
- Ship an MVP web app that wraps the proven core with: Try-On Studio, session gallery, salons directory, and look-based booking.
- Validate end-to-end user journey with automated testing before iterating.

---

## 2) Implementation Steps

### Phase 1 — Core POC: Nano Banana image transformation (isolation, must pass)
**Goal:** Confirm Nano Banana can reliably do hair color, hairstyle, nails, beard, makeup edits.

**Steps**
1. Web research best practices for Gemini image editing prompts (identity preservation, region constraints, negative instructions).
2. Get Nano Banana integration playbook via `integration_playbook_expert_v2`.
3. Acquire sample test images via `vision_expert_agent` (woman portrait, man portrait, hand/nails), store in `/app/tests/assets/`.
4. Implement `/app/tests/test_core.py`:
   - Loads images
   - Calls Nano Banana 5 times (one per category)
   - Saves outputs to `/app/tests/poc_outputs/`
   - Asserts: non-empty bytes, valid image decode, files saved.
5. Prompt iteration loop (do not proceed until all pass):
   - Category-specific prompt templates
   - Strong identity/face preservation instructions
   - Limit changes to requested attribute only
6. Document “known-good” prompt templates + parameters for each category (to reuse in app presets).

**User stories (Phase 1)**
1. As a user, I can see my **hair color** changed to “vibrant red bleach” while my face stays recognizable.
2. As a user, I can see a **hairstyle** change (e.g., short curly bob) without changing my facial identity.
3. As a user, I can see **nail polish** applied with realistic color/shine and minimal hand distortion.
4. As a user, I can see a **beard style** added naturally with clean edges and preserved facial structure.
5. As a user, I can see a **makeup look** applied (smokey eye + lipstick) without altering my facial features.

---

### Phase 2 — V1 App Build: Stylish Partner MVP (build around proven core)
**Goal:** Full working marketplace-style MVP with Try-On + Gallery + Salons + Booking (no login).

**Backend (FastAPI + MongoDB)**
1. Create models (UUID ids): `UserPhoto`, `GeneratedLook`, `StylePreset`, `Salon`, `Booking`.
2. Implement session handling:
   - Frontend generates UUID; send `X-Session-Id` on requests.
3. Implement image handling:
   - `POST /api/upload` saves original to `/app/backend/uploads/`
   - Store metadata in Mongo
   - Serve via `GET /api/uploads/{filename}`.
4. Implement presets + seed:
   - `GET /api/categories`
   - `GET /api/styles/{category}` (≈15 presets/category; includes “red bleach”).
5. Implement core generation:
   - `POST /api/generate` uses stored prompt template + optional custom prompt
   - Calls Nano Banana; saves generated image + metadata; returns `generated_image_url`, `look_id`.
6. Gallery endpoints:
   - `POST /api/looks/save`, `GET /api/looks`, `DELETE /api/looks/{look_id}`.
7. Salon marketplace + booking:
   - `GET /api/salons`, `GET /api/salons/{salon_id}` (seed ~12 salons)
   - `POST /api/bookings`, `GET /api/bookings` (session-scoped).

**Frontend (React + shadcn/ui + Tailwind)**
1. Get UI direction via `design_agent` (beauty/fashion marketplace; editorial + gender-neutral).
2. Pages:
   - Landing (upload CTA)
   - `/try-on` studio (tabs + preset grid + generate)
   - `/gallery` (session saved looks)
   - `/salons` (filters)
   - `/salons/:id` (details)
   - `/book/:salonId` (form; prefill from look)
   - `/bookings` (session bookings).
3. Try-On Studio UX:
   - Before/after slider
   - Loading/progress state per generation
   - Download image
   - “Book this look” CTA routes to salons filtered by service category.
4. Implement lightweight overlay preview where appropriate (fast):
   - Nails: simple color overlay preview on hand region (fallback if AI slow)
   - Hair color: optional quick tint overlay preview before AI generate.

**User stories (Phase 2)**
1. As a user, I can upload a selfie and instantly enter the try-on studio.
2. As a user, I can pick a category and tap a preset to generate a photorealistic result.
3. As a user, I can compare before/after with a slider and decide if I like the look.
4. As a user, I can save results to a session gallery without creating an account.
5. As a user, I can book an appointment at a nearby partner salon for the exact look I tried.

**End of Phase 2 testing**
- Run `testing_agent_v3` for end-to-end: upload → generate → save → salons → booking → bookings list.

---

### Phase 3 — Hardening + polish (post-MVP quality)
**Goal:** Make the MVP robust and delightful without adding auth.

**Steps**
1. Improve prompt safety + consistency:
   - Negative prompts, “change only X”, reduce artifacts.
2. Add generation reliability:
   - Retries/backoff, timeout handling, better error messages.
3. Add basic rate limiting per session + max image size validation.
4. Add curated “service mapping” from presets → salon services for better booking relevance.
5. Add share/download enhancements (watermark optional, consistent filenames).

**User stories (Phase 3)**
1. As a user, if generation fails, I see a clear error and a one-click retry.
2. As a user, I get more consistent edits across presets with fewer distortions.
3. As a user, I can filter salons by the exact service matching my selected look.
4. As a user, I can download my result in high quality with a clean filename.
5. As a user, I can regenerate variants of the same preset to compare options.

**End of Phase 3 testing**
- Re-run `testing_agent_v3` to ensure no regressions in core flow.

---

## 3) Next Actions
1. Run Phase 1 immediately: fetch playbook + sample images + implement `/app/tests/test_core.py` and iterate prompts until all 5 categories pass.
2. After POC success, scaffold backend routes + Mongo models + upload/generate pipeline.
3. Build frontend pages with Try-On Studio first, then Gallery → Salons → Booking.
4. Seed presets + salons and complete E2E testing.

---

## 4) Success Criteria
**Phase 1 (POC) = pass/fail gate**
- All 5 category tests produce valid images saved to `/app/tests/poc_outputs/` with recognizable identity and only requested attribute changed.
- Typical generation latency is acceptable for MVP (target: <30s).

**Phase 2 (MVP)**
- User can complete: upload → generate look → save → browse salons → book → view booking list.
- Images reliably upload/serve; generated URLs render in UI.
- Session-based gallery + bookings persist across refresh (localStorage session id).

**Phase 3 (polish)**
- Fewer failed generations, improved UX for errors/retries, and no regressions in E2E testing.
