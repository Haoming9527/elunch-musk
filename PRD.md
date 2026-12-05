# Product Requirements Document: E-lunch Musk (v1.0 MVP)

| Field | Detail |
| :--- | :--- |
| **Product** | E-lunch Musk |
| **Version** | v1.0 (MVP — Solo Dogfooding & 3-Person Validation) |
| **Author** | VP of Product |
| **Status** | Draft — Ready for Engineering & Design Review |
| **Source Docs** | [BRIEF.md](./BRIEF.md), [Q.md](./Q.md), [WORKFLOW.md](./WORKFLOW.md) |
| **Last Updated** | 2026-12-05 |

---

## 1. Executive Summary & Product Thesis

**One-line summary:** Help a solo home cook decide what to eat, buy the right groceries ahead of time, and cook hands-free by voice—cutting daily meal-prep time and mental effort in half.

### The Problem
Solo home cooks preparing lunch and dinner face a daily friction loop driven by poor timing and high cognitive load. By the time hunger hits, it is too late to plan or shop. Today, this costs **~1 hour of time and mental effort every day** and breaks down in three predictable ways:
1. **Empty fridge:** No advance planning means missing ingredients at mealtime.
2. **Oily fingers on the phone:** Unlocking and scrolling a screen mid-cook breaks flow and makes cooking feel like a chore.
3. **Menu fatigue:** Defaulting to the same meal five days running to avoid decision fatigue.

### The Riskiest Bet
The real blocker is **timing**, not cooking skill. If the product intervenes *before* the weekly grocery shop with a concrete, low-friction list—and then removes screen friction *during* cooking via real-time voice guidance—users will meaningfully cut daily time and mental effort without spending more or wasting food.

---

## 2. Goals, Success Metrics & Guardrails

### Primary Success Metric (North Star)
| Metric | Baseline (Today) | v1 Target | Measurement Method |
| :--- | :--- | :--- | :--- |
| **Daily time & mental effort on meal prep** | ~60 min/day | **≤30 min/day** (≤5 min/day amortized weekly planning + ≤25 min active cooking) | Weekly self-report log + in-app cook session timestamps |

### Product Validation Gate (From `BRIEF.md`)
- **Pass Mark:** At least **2 of 3** test users report that E-lunch Musk was genuinely helpful and saved them time and mental effort across a full weekly cycle (shop → cook).

### Supporting Activation & Quality Metrics
- **Pre-shop readiness:** User receives and checks off the weekly grocery list *before* their scheduled shop.
- **Hands-free completion:** User finishes cooking a full dish **without unlocking their phone** once the session starts.
- **Novelty adoption:** User cooks **at least 1 dish they had never cooked before** during the validation period.

### Guardrails ("Must Not Get Worse")
1. **Food waste:** Purchased ingredients must not go unused/spoiled at a higher rate than baseline. *(Product lever: curated recipes share overlapping base ingredients and scale cleanly to 1-person portions.)*
2. **Grocery spend:** Weekly grocery spend must not increase relative to the user's normal baseline. *(Product lever: pantry check-off before shopping + everyday-ingredient starter library.)*

---

## 3. Target User & Scope Boundaries

### Primary Persona
**The Solo Home Cook** — an individual cooking weekday/weekend lunches and dinners for one at home, who wants variety and reliable nutrition without spending an hour a day deciding, shopping, and juggling recipes on a phone screen.

### In Scope (v1.0)
- Weekly pre-shop planning cadence & advance grocery nudge (Web Push + Email / `.ics` fallback).
- Curated starter library of **~10 tested, fast, solo-portion recipes**, each with per-serving macros (**carbs, fats, protein**).
- Weekly novelty mechanic: **1 proposed new dish** with one-tap opt-out/swap, plus an **"AI Suggested Recipe"** button (max 3 AI-generated preference questions) that also outputs per-serving macros.
- Per-meal macro tracking (**carbs, fats, protein** in grams) displayed on planned meals and automatically logged on cooked meals with simple daily/weekly totals.
- Interactive pre-shop grocery checklist (tap off items already owned).
- Mobile-first PWA hands-free cooking mode powered by **Google Gemini Live voice models** (`gemini-3.8-live`).
- Local-first persistence (no login required) with a thin Node.js/Express backend proxying Gemini Live voice sessions, AI recipe generation, and scheduled nudges.

### Explicit Non-Goals (Not Building in v1.0)
- **Office group lunch picker:** Explicitly out of scope; different user, different problem.
- **Batch cooking / multi-day meal prep workflows:** Deferred as a future bonus.
- **Screen-led step-by-step recipe UI:** Cooking mode is voice-first, not a scrollable recipe blog.
- **Full fridge/pantry inventory management:** No barcode scanning or ongoing depletion tracking; simple pre-shop check-off only.
- **User accounts, auth, or multi-device cloud sync:** Unnecessary friction for solo dogfooding and the 3-person test.
- **Native iOS/Android apps or smart speaker skills:** v1 ships as a mobile PWA.

---

## 4. End-to-End User Journey

```
[1. 2-Min Setup] ──► [2. Pre-Shop Nudge] ──► [3. Review Plan & Shop] ──► [4. Hands-Free Cook]
  Set shop day,        Web Push / Email        Keep or opt out of         Tap "Start Cooking"
  meal count &         pings ahead of          new dish; optional         once; talk to Gemini
  nudge channel        weekly shop             AI 3-Q recipe; tap         Live hands-free until
                                               off owned items            dish is plated
```

### Flow 1: First-Run Setup (Target: ≤2 minutes, zero login)
1. User opens the PWA on their phone (prompted to "Add to Home Screen" for best experience).
2. User configures three settings:
   - **Weekly shop schedule:** Day of week + time (e.g., Sunday 10:00 AM) and nudge lead time (default: evening before, e.g., Saturday 6:00 PM).
   - **Weekly meal count:** Number of home lunches/dinners to plan (default: 5 meals/week).
   - **Nudge channel:** Enable Web Push notifications and/or enter an email address or download a recurring `.ics` calendar reminder (critical fallback for iOS Safari users).
3. Optional: quick dietary exclusions (e.g., vegetarian, no shellfish, no dairy) stored locally.

### Flow 2: Pre-Shop Nudge, Weekly Plan & Grocery List
1. At the scheduled lead time before shopping, the user receives a ping with a direct link into this week's plan.
2. The app presents a **draft weekly meal plan** for the chosen meal count:
   - Draws from the **~10 curated starter recipes**, avoiding dishes cooked in the previous week.
   - Highlights **1 proposed "New Dish"** (a recipe the user hasn't cooked yet) with an explicit **"Try it" / "Opt out & swap"** control.
   - Provides an **"AI Suggested Recipe"** button:
     - Tapping it starts a compact, structured flow that asks **at most 3 AI-generated questions** about the user's preferences (e.g., craving/cuisine, protein/dietary mood, max prep effort).
     - Returns 1 tailored, ≤25-minute solo recipe that the user can accept into the week's plan (replacing a slot or adding a meal) or discard.
3. Below (or next step from) the confirmed meal plan is a **merged, deduplicated grocery list** grouped by simple store sections (Produce, Protein, Pantry/Dairy).
4. **Pantry check-off:** The user taps off items they already have at home. Unchecked items remain as the active shopping list.

### Flow 3: Hands-Free Voice Cooking Session (Gemini Live)
1. At mealtime, the user opens the planned dish (with a quick 5-second glance at the ingredient list before hands get messy) and taps **"Start Cooking"** once.
2. The PWA:
   - Requests **Screen Wake Lock** so the phone never locks mid-cook.
   - Requests microphone permission (cached after first use) and connects over WebSocket (`/api/live-ws`) via the thin Express proxy to **Google Gemini Live (`gemini-3.8-live`)**.
   - Injects the active recipe (title, ingredients with quantities, ordered steps, timers, and substitution hints) into the Live session's system instruction.
3. **Voice-first interaction:**
   - Gemini greets briefly and reads Step 1.
   - User speaks naturally at any time—no rigid wake-word syntax required:
     - Step navigation: *"Next step"*, *"Wait, repeat that"*, *"Go back one step"*.
     - Quantities & details: *"How much garlic again?"*, *"Medium heat or high?"*.
     - Freeform cooking Q&A: *"My pan is smoking, what do I do?"*, *"How do I know when the chicken is done?"*.
     - Timers: *"Set a 6-minute timer for the pasta"* (executed via async non-blocking function calling; plays an audible chime when done).
     - Natural barge-in: User can interrupt Gemini mid-sentence without waiting for it to finish speaking.
4. **Minimalist Cooking Screen (Not Screen-Led):**
   - Displays only: dish name, large step indicator (e.g., `Step 3 of 6`), live voice state indicator (Listening / Speaking / Thinking), active countdown timers, and large-target emergency controls (**Mute/Push-to-Talk**, **Next**, **End Session**) for noisy-kitchen fallback.
5. Upon finishing the final step, Gemini wraps up and the app marks the dish as **Cooked**, automatically logging its **macros (carbs, fats, protein)** for the day/week (and tracking repeats and the "new dish" milestone).

### Flow 4: Failure Recovery ("When It Goes Wrong")
- **Missing ingredient at cook time:** User asks Gemini Live (*"I'm out of scallions / I forgot soy sauce"*) → Gemini immediately suggests a practical pantry substitution, or offers to pivot to another planned dish, and can invoke a tool to **flag the missing item for next week's grocery list**.
- **Noisy kitchen / exhaust fan interference:** If automatic Voice Activity Detection (VAD) struggles with background noise, the user can tap a large **Push-to-Talk** toggle or use the oversized **Next / Repeat** tap targets.
- **Connection drop / long cook session:** If the WebSocket drops or receives a `GoAway` signal, the client silently reconnects with session resumption and preserves current step + active timers without forcing the user to start over.

---

## 5. Functional Requirements & Acceptance Criteria

### FR-1: Onboarding & Weekly Schedule (P0)
- **FR-1.1:** Users can complete setup without creating an account or signing in.
- **FR-1.2:** Users can configure shopping day/time, nudge lead time, weekly meal count (1–14), and optional dietary exclusions.
- **FR-1.3:** Settings persist locally in browser storage (`localStorage` / `IndexedDB`).
- **Acceptance Criteria:**
  - *Given* a first-time user opens the PWA, *when* they set shop day, meal count, and notification preference, *then* setup completes in ≤2 minutes and immediately generates their first draft weekly plan.

### FR-2: Curated Library, Weekly Plan & Novelty (P0)
- **FR-2.1:** Ship with a curated starter library of **~10 tested recipes**, each designed for 1 person, ≤25 minutes active cook time, overlapping everyday ingredients, and explicit per-serving **macros (`carbs`, `fats`, `protein` in grams)**.
- **FR-2.2:** Weekly plan auto-selects meals avoiding dishes marked "Cooked" in the prior 7 days, displaying per-meal macros on each dish card.
- **FR-2.3:** Every weekly plan explicitly flags **1 new dish** (never cooked by this user) with a one-tap **Opt Out / Swap** button.
- **FR-2.4 (AI Suggested Recipe):** The planning screen includes an **"AI Suggested Recipe"** button.
  - Clicking it runs an interactive AI prompt that asks **at most 3 targeted preference questions** (one at a time or in a tight 3-step micro-flow).
  - After ≤3 answers, it generates 1 complete, structured recipe (ingredients with quantities, per-serving **carbs, fats, and protein** in grams, ordered voice-friendly steps, ≤25 min active time) that can be added to the weekly plan and merged into the grocery list.
- **Acceptance Criteria:**
  - *Given* a user views their weekly plan, *when* they opt out of the proposed new dish, *then* it swaps to another recipe and updates the grocery list immediately.
  - *Given* a user taps "AI Suggested Recipe", *when* they answer the AI-generated questions, *then* the flow asks no more than 3 questions and returns a cookable, voice-ready recipe whose ingredients automatically appear in the weekly grocery list.

### FR-3: Pre-Shop Nudge & Grocery Checklist (P0)
- **FR-3.1:** Combine all ingredients for the confirmed weekly plan into a single deduplicated list (aggregating quantities where units match).
- **FR-3.2:** Users can tap any item to mark it **"Already have"** (visually struck through / moved to bottom) or **"In cart"** while shopping.
- **FR-3.3:** Deliver the advance nudge before the configured shop time via **Web Push (PWA)**, with **Email** and/or **`.ics` calendar reminder** as first-class fallbacks (ensuring iOS users without Home Screen PWA install still receive the ping).
- **Acceptance Criteria:**
  - *Given* a user configured Sunday 10 AM shopping with a Saturday 6 PM nudge, *when* Saturday 6 PM arrives, *then* the user receives a ping (Push or Email/Calendar) linking directly to their weekly checklist before they shop. *(Maps to `BRIEF.md` User Story 1.)*

### FR-4: Hands-Free Voice Cooking via Gemini Live (P0)
- **FR-4.1:** Tapping **"Start Cooking"** activates Screen Wake Lock and establishes a real-time bidirectional WebSocket audio session with **`gemini-3.8-live`**.
- **FR-4.2:** The voice agent supports natural conversational step navigation (`next`, `back`, `repeat`), ingredient quantity queries, freeform cooking Q&A, and real-time substitutions.
- **FR-4.3:** The voice agent supports **asynchronous non-blocking function calling** (`behavior: "NON_BLOCKING"`) for:
  - `set_timer(label, duration_seconds)` — starts a local audible countdown timer in the PWA.
  - `update_step(step_number)` — keeps the glanceable step counter synced with the spoken walkthrough.
  - `flag_missing_ingredient(item_name)` — adds a missing item to next week's shopping list.
  - `complete_cooking()` — marks the dish cooked hands-free, logs its macros (`carbs`, `fats`, `protein`), and releases Wake Lock.
- **FR-4.4:** Supports natural barge-in: when the user speaks while Gemini is talking (`interrupted === true`), audio playback stops immediately and clears the output queue.
- **FR-4.5:** Audio responses remain concise and kitchen-friendly (1–3 short spoken sentences per turn unless the user asks for detail).
- **Acceptance Criteria:**
  - *Given* a user taps "Start Cooking" with clean hands, *when* they cook the entire recipe using only their voice to advance steps, ask a question, and set a timer, *then* the screen never locks and they complete the dish without touching or unlocking the phone. *(Maps to `BRIEF.md` User Story 2.)*

### FR-5: Cook Completion, Macro Tracking & Post-Cook Pulse (P0 / P1)
- **FR-5.1 (P0 — Macro Tracking):** Every recipe (curated and AI-generated) must carry per-serving macros (`carbs`, `fats`, `protein` in grams). Marking a meal complete automatically logs `cooked_at` and snapshots its macros locally, updating a lightweight daily and weekly macro summary (total carbs, fats, protein).
- **FR-5.2 (P0 — Voice Macro Awareness):** The Gemini Live cooking session receives the meal's macros in its context so the user can ask hands-free (e.g., *"How much protein is in this?"*).
- **FR-5.3 (P1 — Validation Pulse):** Optional 1-tap post-cook pulse ("Saved time?" Yes / Somewhat / No) to capture validation data effortlessly during the 3-person test.
- **Acceptance Criteria:**
  - *Given* a user views any planned meal (curated or AI-generated) or marks it cooked, *then* its carbs, fats, and protein (g) are visible on the meal and recorded in the cook log's daily/weekly macro totals.

---

## 6. Starter Recipe Library Specification (~10 Recipes)

To protect the **≤25 min cooking target** and **food waste / grocery spend guardrails**, the ~10 curated starter recipes must follow strict design rules:
- **Portioning:** Written natively for **1 serving** (no awkward leftover halves of perishable produce unless reused in another starter recipe that week).
- **Shared Pantry Backbone:** Overlap across common staples (eggs, garlic, scallions, soy sauce, rice/noodles, chicken/tofu, leafy greens, olive/sesame oil) so buying for 4–5 meals minimizes waste and cost.
- **Active Time:** Every recipe ≤25 minutes from fridge to plate.
- **Voice-First Schema:** Each step is atomic (1 clear action per step, ≤25 words) with explicit heat level, visual/sensory doneness cues, timer durations, and common substitutions so Gemini Live can guide accurately without rambling.

```json
{
  "id": "scallion-ginger-chicken-rice",
  "title": "Scallion Ginger Chicken Bowl",
  "activeMinutes": 20,
  "servings": 1,
  "macros": { "carbsGrams": 48, "fatsGrams": 14, "proteinGrams": 38 },
  "tags": ["high-protein", "one-pan"],
  "ingredients": [
    { "name": "chicken thigh (boneless)", "quantity": 180, "unit": "g", "category": "Protein", "substitutes": ["firm tofu", "chicken breast"] },
    { "name": "scallions", "quantity": 2, "unit": "stalks", "category": "Produce", "substitutes": ["half a small onion"] }
  ],
  "steps": [
    { "index": 1, "instruction": "Cut the chicken into bite-size pieces and pat dry with a paper towel.", "timerSeconds": null },
    { "index": 2, "instruction": "Heat one tablespoon of oil in a skillet over medium-high heat until shimmering.", "timerSeconds": 60 }
  ]
}
```

---

## 7. Technical & Architectural Requirements

### High-Level Architecture: Local-First PWA + Thin Backend

| Layer | Responsibility | Key Technologies / APIs |
| :--- | :--- | :--- |
| **Frontend (Mobile PWA)** | UI, local state, grocery checklist, audio capture/playback, Screen Wake Lock, timers | TypeScript, PWA (`manifest.json` + Service Worker), `IndexedDB` / `localStorage`, Screen Wake Lock API, Web Audio API (`AudioWorklet`) |
| **Thin Backend (Express Proxy)** | Proxy Gemini Live WebSocket sessions; serve the 3-question AI Recipe endpoint; schedule/send pre-shop nudges | Node.js / Express + `ws` on Google Cloud Run, `@google/genai` (`>=3.5.0`), Web Push (`web-push`) + Resend email |
| **Voice AI (Real-Time)** | Bidirectional voice cooking assistant | **Google Gemini Live API (`gemini-3.8-live`)** over WebSockets |
| **Text AI (On-Demand)** | 3-question AI Suggested Recipe flow | **Gemini (`gemini-4-hydrogen`)** via `@google/genai` with structured JSON output |

### Gemini Live API Implementation Requirements
1. **Connection Strategy (Prototype Proxy):** The PWA never embeds a Gemini API key. When the user taps "Start Cooking", the PWA opens a WebSocket to `/api/live-ws` on the thin Express server, which connects to `gemini-3.8-live` using `GEMINI_API_KEY` from Cloud Run environment variables. *(Post-prototype hardening can swap to client ephemeral tokens without changing the UX.)*
2. **SDK & Protocol:** Use the official `@google/genai` SDK (`>=3.5.0`; never deprecated `@google/generative-ai`). Send microphone chunks via `sendRealtimeInput({ audio: { data, mimeType: 'audio/pcm;rate=16000' } })` and play returned `24kHz` little-endian 16-bit mono PCM audio via Web Audio API.
3. **Voice Activity Detection & Interruption:** Use server VAD by default with client-side echo cancellation (`echoCancellation: true`, `noiseSuppression: true` on `getUserMedia`). When `serverContent.interrupted === true`, immediately flush the audio playback buffer. Provide a UI toggle to switch to manual Push-to-Talk in loud kitchens.
4. **Non-Blocking Tool Calls:** Declare `set_timer`, `update_step`, `flag_missing_ingredient`, and `complete_cooking` with `behavior: "NON_BLOCKING"` so spoken guidance never stalls while local state updates.
5. **Session Longevity:** Enable context compression and session resumption; handle `GoAway` signals gracefully so 25–45 minute cooking sessions never abruptly terminate.

### Privacy & Cost Controls
- All user preferences, cook history, and grocery lists live locally on the user's device.
- Audio streams transiently through the Express WebSocket proxy to Google's Gemini Live endpoint; the server never records or persists kitchen audio.
- Enforce a reasonable per-session timeout (e.g., 45 minutes max, auto-end after 10 minutes of silence) to prevent runaway Live API token spend if a user forgets to close the tab.

---

## 8. Risks, Assumptions & Mitigations

| Risk | Severity | Mitigation |
| :--- | :--- | :--- |
| **iOS Safari Web Push friction** (requires installing PWA to Home Screen first) | High | Treat Email and `.ics` calendar reminders as first-class nudge channels during onboarding, not hidden fallbacks. |
| **Kitchen noise triggers false VAD interruptions** (sizzling pan, range hood) | High | Enable browser noise suppression + echo cancellation; ship an always-accessible oversized Push-to-Talk toggle and big-target Next/Repeat buttons. |
| **AI Suggested Recipe suggests obscure/expensive ingredients** (violates waste & spend guardrails) | Medium | Constrain the AI recipe system prompt to ≤25 min active cook time, 1 serving, ≤8 total ingredients, and bias toward common pantry staples. |
| **Screen locks or browser suspends tab mid-cook** | Medium | Acquire Screen Wake Lock on "Start Cooking" and re-acquire on `visibilitychange`; keep audio context active. |
| **External demand is unvalidated** (`BRIEF.md`: all evidence so far is self-reported) | High | Keep v1 ruthlessly small (local-first, no auth, 10 recipes) and run the 3-person validation test before investing in accounts, native apps, or growth features. |

---

## 9. Rollout & Validation Plan

1. **Phase 0 — Concierge Smoke Test (Can run immediately, 0 code required):**
   - Run the face-to-face test from `BRIEF.md` with 3 people: tell them ahead of time what to buy, then talk them through cooking. Validate whether timing + hands-free guidance hits the **2 of 3 pass mark**.
2. **Phase 1 — Solo Dogfooding (1–2 weeks):**
   - Build v1 MVP and use it for your own real lunches and dinners. Verify: ≤30 min/day target, zero phone-unlocks while cooking, stable Gemini Live audio in a real kitchen, and no increase in food waste or spend.
3. **Phase 2 — 3-Person Validation Beta (1–2 weeks):**
   - Share the PWA URL with 3 solo home cooks. Collect post-cook pulse responses and a 10-minute debrief at week's end.
   - **Go / Pivot Decision:** If ≥2 of 3 hit the pass mark and guardrails hold, invest in v1.1 (expanded library, recipe saving/favorites, lightweight accounts). If not, diagnose whether the breakdown was planning timing, recipe fit, or voice friction.

---

## 10. Post-MVP Roadmap (v1.1 — Tactile 3D Kitchen & Visual Polish)

Collected after the v1.0 MVP validation gate (Merge Point 2) to elevate visual craft and spatial intuition without delaying the core v1.0 validation loop:

### Post-MVP-1: Groceries 3D Mode (Interactive Open Fridge & Pantry)
- **Dual-mode tab bar on `/groceries`:** Switch seamlessly between **List Mode** (current Fridge/Pantry rows) and **3D Mode** backed by the exact same `elunch_v1_groceries` state.
- **Spatial Fridge & Pantry:** Displays an interactive 3D open-door fridge and open-door pantry cupboard stocked with all ingredients needed for the weekly plan.
- **Direct Manipulation (Have ↔ Buy):**
  - Clicking/tapping any 3D ingredient toggles it between **Have** (solid, full-color on the shelf) and **Don't have / Buy** (grayed-out, translucent ghost silhouette).
  - Hovering (or long-press/focus on touch) displays a floating **label** with the ingredient's name and quantity.
  - Every toggle updates the **Shopping List notepad** below in real time, identical to List Mode.

### Post-MVP-2: Explodable 3D Dishes (Assembled ↔ Disassembled Layers)
- **Interactive Dish Anatomy:** On `/plan` (dish card / carousel detail) and `/cook/$recipeId` (pre-cook glance), users can switch a dish into an **interactive 3D view** with an **Assemble / Explode** toggle or scrub slider.
- **Layered Breakdown:** Exploding a dish separates it vertically into its culinary layers (e.g., base grain/noodles → protein → vegetables → aromatics & sauce), with callout labels showing each layer's ingredient quantity and macro role (`C / F / P`).
- **Additional 3D Touchpoints:** Explore additional spatial moments (documented in [UI-IDEAS.md](./UI-IDEAS.md)), such as a 3D animated macro vessel/bento breakdown and an ambient 3D cooking presence orb/skillet visualizer during Gemini Live voice sessions.

---

## 11. Open Implementation Decisions (~10% Remaining)

These do not block starting the build and can be decided during implementation:
1. **Exact 10 starter recipes:** Finalize the initial 10 dishes (cuisine mix, overlapping ingredient matrix, and verified per-serving macros).
2. **Gemini Live voice persona:** Pick the default voice preset and tone (concise, calm sous-chef vs. upbeat) during Phase 1 dogfooding.

---

## 11. Post-MVP Vertical Slice 4: Interactive 3D Kitchen & Explodable 3D Dishes

> **Status:** Active Post-MVP Build (`slice-4`, locked in [Q.md](./Q.md) EQ6–EQ9 and [IMPL.md](./IMPL.md)).  
> **Intent:** Elevate E-lunch Musk's tactile kitchen-counter identity with lazy-loaded Vanilla Three.js spatial 3D views that share 100% of existing state (`elunch_v1_groceries`, `elunch_v1_plan`).

### Feature 1: Groceries Page — Dual-Mode Kitchen View (`List Mode` & `3D Mode`)
- **Two Tabs on `/groceries`:**
  1. **`List Mode`:** The existing Fridge & Pantry checklist with `Have` / `Buy` toggle switches and the bottom skeuomorphic notepad Shopping List.
  2. **`3D Mode`:** Lazy-loaded Vanilla Three.js scene with camera preset pills (**`Fridge`** | **`Pantry`** | **`Both`**, defaulting to **`Fridge`**) and a 1-tap **"Mark All Have" / "Reset"** toolbar helper:
     - **3D Fridge:** Open-door refrigerator containing planned fridge ingredients (`Produce`, `Protein`, `Dairy`).
     - **3D Pantry:** Open-door wooden pantry cupboard containing planned pantry staples (`Pantry`).
     - **Tap-to-Toggle Stock State & Hover Labels:** Hovering shows a floating name/quantity/status pill; clicking toggles between **Visible (solid full-color)** = *Have* and **Translucent (desaturated ghost)** = *Buy* (immediately synced with the Shopping List notepad below and `localStorage`).

### Feature 2: Explodable 3D Dishes (`/plan` & `/cook/$recipeId`)
- **"3D Layers" toggle** on dish cards (New Dish carousel on `/plan` and pre-cook header on `/cook/$recipeId`).
- Dynamically decomposes all 10 starter recipes and AI-generated recipes into 3–5 culinary layers (`Base → Protein → Greens & Veg → Sauce & Aromatics → Garnish & Finish`).
- Includes both a **1-tap Explode / Assemble** button and a **`0%–100%` scrub slider**, revealing layer labels and dominant macro badges (`C / F / P`) as layers separate.
- **Guardrails:** Lazy-loaded via `React.lazy`, with graceful fallback to List Mode / 2D dish photography if WebGL is unavailable or `prefers-reduced-motion: reduce` is enabled.

