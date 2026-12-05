# E-lunch Musk — PRD Discovery Questions (`Q.md`)

**Goal:** Reach ≥80% confidence to write a complete PRD in **at most 8 questions**, starting from [BRIEF.md](./BRIEF.md).

**Status:** Complete (8 of 8 questions answered)  
**Estimated PRD Readiness:** ~90% (ready to write PRD)

---

## Batch 1 — Core Product Scope, Channel & Loop (Q1–Q4)

### Q1. Target user & meal scope for v1
**Why it matters:** `BRIEF.md` lists "office group vs. solo home prep" under Open Questions, even though "Not building" excludes office group lunch. Confirming the exact user and meal scope locks down the PRD boundary.

**Options considered:**
1. **(Recommended)** Solo home cook — lunches & dinners (confirming office group lunch is out of scope)
2. Solo home cook — dinners only (keep v1 even narrower)
3. Small household (1–2 people) — lunches & dinners at home
4. Hybrid — solo home prep plus a lightweight office-lunch picker

**Answer:** Solo home cook — lunches & dinners (confirming office group lunch is out of scope).

---

### Q2. Platform & hands-free voice UX
**Why it matters:** "Your phone pings about buying X, Y, Z" + "finish a dish without unlocking my phone" + "not a screen-led step-by-step view" is the single biggest technical and UX architecture decision for the PRD.

**Options considered:**
1. **(Recommended)** Mobile web app (PWA) — push/calendar/chat nudge for groceries + tap "Start cooking" once before hands get oily to keep screen awake with voice commands
2. Messaging bot (WhatsApp/Telegram) for weekly grocery list + mobile web voice companion for hands-free cooking
3. Native mobile app (iOS/Android) with native push notifications and Siri/Assistant or lock-screen voice control
4. Smart speaker skill (Alexa / Google Home) for cooking + phone notifications for groceries

**Answer:** Mobile web app (PWA) — nudge for groceries + tap "Start cooking" once before hands get oily to keep screen awake with voice commands.

---

### Q3. Recipe sourcing & "new dish" opt-out flow
**Why it matters:** Determines the data model, AI/content pipeline, and whether the "new dish" offer happens *before* shopping (so ingredients are on hand) or *at* cook time.

**Options considered:**
1. **(Recommended)** AI-generated recipes tailored to preferences/time — new dish proposed during weekly planning (with opt-out/swap) so ingredients are bought ahead
2. Curated starter library (e.g. 20–30 fast, tested recipes) — new dish proposed during weekly planning with opt-out
3. User's own favorite dishes + AI suggests 1–2 new dishes per week during planning
4. AI-generated on the fly at cook time based on whatever is in the fridge

**Answer:** Curated starter list with ~10 tested recipes. A new dish is proposed during weekly planning. Includes an option button to press "AI suggested recipe", which asks the user a maximum of 3 AI-generated questions about their preferences.

---

### Q4. Weekly planning cadence & pantry handling
**Why it matters:** Defines how the advance nudge is triggered and how the app prevents buying duplicate ingredients without creating tedious inventory chores.

**Options considered:**
1. **(Recommended)** User sets a weekly shop day/time + number of meals → app pings beforehand with a checklist where you tap off items you already own
2. User triggers "Plan my week" on demand (with a gentle weekly reminder) + check-off pantry items
3. Rolling day-before nudges for the next 1–2 meals (for frequent small grocery runs)
4. Maintain a lightweight fridge/pantry inventory that the app tracks as you cook

**Answer:** User sets a weekly shop day/time + meal count → app pings beforehand with a checklist to tap off items already owned.

---

## Batch 2 — Metrics, Voice Mechanics, Notifications & Build Scope (Q5–Q8)

### Q5. Success target & "Must not get worse" guardrails
**Why it matters:** Both fields are explicitly blank in `BRIEF.md`. Setting a concrete target and guardrail lets the PRD define measurable acceptance criteria and trade-off rules.

**Options considered:**
1. **(Recommended)** Target: ≤30 min/day total (≤5 min weekly planning + ≤25 min cooking); Must not get worse: food waste & grocery spend
2. Target: ≤20 min/day total; Must not get worse: meal quality/taste & nutrition
3. Target: ≤30 min/day total; Must not get worse: meal variety (no repeat within 3 days) & food waste
4. Target: qualitative pass mark only for v1 (2 of 3 testers say it saved time & mental effort); Must not get worse: grocery spend

**Answer:** Target: ≤30 min/day total (≤5 min weekly planning + ≤25 min cooking); Must not get worse: food waste & grocery spend.

---

### Q6. Hands-free cooking commands & "if it goes wrong" recovery
**Why it matters:** Defines the exact voice architecture for the PWA cooking session and handles the brief's failure modes (missing ingredients, mid-cook questions, oily fingers).

**Options considered:**
1. **(Recommended)** Core voice commands ("next", "back", "repeat", "how much/ingredients", "timer") + spoken TTS + big-target tap fallback for noisy kitchens; pre-cook ingredient check flags missing items with quick swap or "add to next shop"
2. Minimal voice commands ("next", "back", "repeat") + spoken TTS only; missing ingredients handled via manual checklist before starting
3. Conversational AI voice assistant during cooking (freeform Q&A + substitutions) + step navigation
4. Auto-paced timed audio walkthrough with voice pause/resume only

**Answer:** Conversational AI voice assistant during cooking using **Google Gemini Live voice models** (real-time bidirectional voice for step navigation, freeform Q&A, and ingredient substitutions).

---

### Q7. Weekly grocery nudge delivery channel (PWA)
**Why it matters:** On iOS Safari, Web Push only works after the user installs the PWA to their Home Screen. Choosing the nudge channel determines backend complexity and whether users actually receive the ping before shopping.

**Options considered:**
1. **(Recommended)** Web Push (PWA) + fallback to Email or Calendar reminder (`.ics`) so users don't miss the nudge if Web Push isn't enabled
2. Web Push (PWA) only (assume users install the PWA to Home Screen)
3. Email or SMS/WhatsApp reminder with a direct link into the weekly grocery checklist
4. In-app reminder only for v1 (defer push/email delivery until after the 3-person validation test)

**Answer:** Web Push (PWA) + fallback to Email or Calendar reminder (`.ics`) so iOS users don't miss the nudge.

---

### Q8. Accounts, persistence & v1 build scope
**Why it matters:** Determines auth, storage, and backend architecture — whether v1 is built for solo dogfooding + the 3-person test, or as a multi-device cloud-synced beta.

**Options considered:**
1. **(Recommended)** Local-first (no login, browser storage) for solo dogfooding + 3-person test, with a thin backend only for Gemini Live session tokens, the AI 3-question recipe flow & scheduled nudges
2. Lightweight account (magic-link email or OAuth) with cloud sync so users can plan on desktop and cook on phone
3. Single-user personal prototype first (zero auth, local-only) — add multi-user after validation
4. Full multi-user web app with auth, cloud DB, and beta invite links

**Answer:** Local-first (no login, browser storage) for solo dogfooding + 3-person test, with a thin backend only for Gemini Live tokens, AI 3-question recipe flow & scheduled nudges.

---

## Summary of Locked-In Decisions (PRD Readiness: ~90%)
- **User & Scope:** Solo home cook prepping lunches & dinners (office group lunch explicitly out of scope).
- **Platform:** Mobile-first PWA with Screen Wake Lock (tap "Start cooking" once before hands get oily).
- **Voice Cooking Mode:** Conversational AI assistant powered by **Google Gemini Live voice models** (hands-free step walkthrough, freeform Q&A, and missing-ingredient substitutions).
- **Recipes & Novelty:** ~10 curated, tested starter recipes; weekly plan proposes 1 new dish (with opt-out/swap) plus an **"AI suggested recipe"** button that asks at most 3 AI-generated preference questions.
- **Planning & Groceries:** User sets weekly shop day/time + meal count; app sends a pre-shop nudge (Web Push + Email/`.ics` fallback) with an interactive grocery checklist to tap off already-owned items.
- **Metrics & Guardrails:** Reduce daily time & mental effort from ~1 hr/day to **≤30 min/day** (≤5 min weekly planning + ≤25 min cooking); **must not get worse:** food waste and grocery spend.
- **Architecture:** Local-first (no login, browser storage) for solo dogfooding and the 3-person validation test, backed by a thin server for Gemini Live ephemeral tokens, the 3-question AI recipe generator, and scheduled nudges.

---

# Part 2 — Engineering Implementation Discovery (`IMPL.md`)

**Role:** VP of Engineering  
**Goal:** Lock down technical stack, deployment/scheduler, Gemini Live audio architecture, nudge infra, and testing bar in **at most 5 questions** before writing a vertical-slice `IMPL.md`.

**Status:** Complete (5 of 5 engineering questions answered)

### EQ1. Frontend + Backend Stack & Repo Shape
**Why it matters:** Sets the project scaffolding, PWA tooling, TypeScript sharing between client and thin backend, and developer velocity.

**Options considered:**
1. **(Recommended)** Next.js (App Router, TypeScript, Tailwind CSS) — single repo with PWA + API routes for ephemeral tokens, AI recipe, and cron nudges
2. Vite + React (TypeScript, Tailwind) frontend + Hono / Cloudflare Workers thin backend
3. SvelteKit (TypeScript, Tailwind) — single full-stack app with PWA + server endpoints
4. Vanilla / Preact lightweight PWA + Node.js/Express thin backend

**Answer:** React + TanStack (Vite + React + TanStack Router & TanStack Query) + simple Node.js/Express server to proxy LLM API calls and live voice models.

---

### EQ2. Hosting, Cron Scheduler & Nudge Subscription Storage
**Why it matters:** User data is local-first (no login), but scheduled Web Push / Email nudges require a lightweight server-side schedule store and cron runner.

**Options considered:**
1. **(Recommended)** Vercel (Next.js + Vercel Cron) + Upstash Redis / Turso solely for push/email nudge schedules
2. Cloudflare Pages + Workers + Cron Triggers + Cloudflare KV/D1
3. Fly.io / Railway single container (Node + SQLite + in-process cron) — zero vendor lock-in
4. Local dev first + `.ics` calendar file for early slices; defer server-side push/email scheduler to the final slice

**Answer:** Google Cloud Run as the host.

---

### EQ3. Gemini Live Audio Connection Strategy
**Why it matters:** Determines audio latency, mobile browser compatibility, server infrastructure (stateless vs. long-lived WebSockets), and fallback resilience.

**Options considered:**
1. **(Recommended)** Direct browser-to-Gemini WebSocket using backend-minted ephemeral tokens (`@google/genai`) + Web Audio `AudioWorklet` (16kHz PCM in / 24kHz PCM out)
2. Server-relayed WebSocket proxy (browser → backend → Gemini Live) — requires long-lived server, slightly higher latency
3. Managed WebRTC bridge (LiveKit / Pipecat) for extra-resilient mobile network & echo handling (adds third-party dependency)
4. Direct WebSocket with ephemeral tokens + fallback to browser Web Speech API (STT/TTS) if Gemini Live is unavailable

**Answer:** Fastest, most direct implementation (prototype; security is secondary) — Express WebSocket proxy to Gemini Live aligned with EQ1.

---

### EQ4. Email Nudge Fallback Provider
**Why it matters:** iOS Safari Web Push requires installing the PWA to the Home Screen; choosing the email/`.ics` fallback determines whether any external email/DNS setup is needed for v1.

**Options considered:**
1. **(Recommended)** Resend (simple REST API, free tier) + client-generated `.ics` calendar download
2. Postmark / SendGrid REST API + client-generated `.ics` calendar download
3. Client-generated `.ics` calendar download only in v1 (zero email/DNS setup; Web Push for Android & installed iOS PWA)
4. SMTP via personal Gmail / app password (dogfooding + 3-person test only)

**Answer:** Resend (simple REST API, free tier) + client-generated `.ics` calendar download.

---

### EQ5. Testing & Quality Bar for Vertical Slices
**Why it matters:** Sets the Definition of Done for every vertical slice in `IMPL.md`.

**Options considered:**
1. **(Recommended)** Pragmatic MVP bar: Vitest unit tests for core logic (grocery merge, plan rotation, Zod schemas) + manual mobile device checklist for PWA/audio slices
2. Full-stack E2E bar: Vitest unit tests + Playwright E2E tests (including mocked Gemini Live WebSocket) + CI workflow
3. Speed-first prototype bar: TypeScript strict mode + Zod runtime validation + manual smoke tests per slice
4. Contract-driven bar: Zod schemas + API contract tests + live Gemini smoke test script

**Answer:** Keep tests to smoke tests only.

---

## Slice 4 (Post-MVP) — Interactive 3D Kitchen & Explodable Dishes

### EQ6. 3D Rendering Stack (React 19 Compatibility)
**Answer:** Vanilla Three.js (`three` + `OrbitControls` inside lazy-loaded React wrappers via `React.lazy`) — zero React 19 peer-dependency friction, small bundle, deterministic raycasting & animation.

### EQ7. Mobile 3D Fridge & Pantry Framing
**Answer:** Single 3D stage with quick camera preset pills (**`Fridge`** | **`Pantry`** | **`Both`**), defaulting to **`Fridge`** for comfortable mobile tap targets.

### EQ8. 3D Mode Initial Stock Helper
**Answer:** Keep fresh grocery items defaulting to **Buy** (desaturated translucent ghost in 3D), plus add a 1-tap **"Mark All Have"** / **"Reset"** bulk helper in the 3D toolbar.

### EQ9. Explodable 3D Dish Controls & Coverage
**Answer:** Provide both a 1-tap **Explode / Assemble** toggle AND a smooth **`0%–100%` scrub slider**, dynamically supporting all 10 starter recipes and any AI-generated recipes.
