# Implementation Specification: E-lunch Musk (v1.0 MVP)

| Field | Detail |
| :--- | :--- |
| **Product** | E-lunch Musk |
| **Role** | VP of Engineering |
| **Delivery Strategy** | Vertical Slices — 2 Concurrent Streams after Slice 0 |
| **Source Docs** | [PRD.md](./PRD.md), [WORKFLOW.md](./WORKFLOW.md), [Q.md](./Q.md), [BRIEF.md](./BRIEF.md) |
| **Last Updated** | 2026-12-05 |

---

## 1. Architecture Overview

E-lunch Musk v1 is a **single-container TypeScript monorepo** deployed to **Google Cloud Run**. The Node.js/Express server serves the built Vite/React PWA static assets and acts as a thin proxy for Gemini Live (`gemini-3.8-live`), Gemini text (`gemini-4-hydrogen`), and pre-shop nudges (Web Push + Resend email). All user meal plans, cook logs, and grocery checklists live **local-first in browser storage** (zero login).

```
┌────────────────────────────────────────────────────────────────────┐
│  Mobile Browser (PWA) — Vite + React + TanStack Router/Query       │
│  • Local persistence: localStorage (plans, checklist, cook log)    │
│  • Screen Wake Lock API + Web Audio AudioWorklet (16k in / 24k out)│
│  • Client-side .ics generator + Web Push subscription              │
└───────────────────┬───────────────────────────────┬────────────────┘
                    │ HTTPS (REST)                  │ WSS (/api/live-ws)
                    ▼                               ▼
┌────────────────────────────────────────────────────────────────────┐
│  Google Cloud Run (Single Docker Container — Node.js + Express)    │
│  • Serves built PWA static files (client/dist)                     │
│  • POST /api/ai-recipe        → @google/genai (gemini-4-hydrogen)  │
│  • WS   /api/live-ws          → @google/genai (gemini-3.8-live)    │
│  • POST /api/nudges/subscribe → stores schedule (Firestore / JSON) │
│  • POST /api/nudges/dispatch  → Cloud Scheduler hourly trigger     │
└───────────────────┬───────────────────────────────┬────────────────┘
                    │                               │
                    ▼                               ▼
         Google Gemini API                 Resend API + Web Push
    (gemini-3.8-live / 4-hydrogen)      (Email & Push Notifications)
```

### Key Technical Choices (Locked in `Q.md`)
- **Frontend:** Vite + React 19 + TypeScript + TanStack Router + TanStack Query + Tailwind CSS.
- **Backend:** Node.js 22 + Express + `ws` (WebSocket server) + `@google/genai` (`>=3.5.0`).
- **Hosting:** Google Cloud Run (HTTPS out of the box—required for PWA, Mic, Wake Lock, and Web Push—plus native WebSocket support up to 60 min timeout).
- **Nudge Persistence & Cron:** Google Cloud Scheduler (hourly) hitting `POST /api/nudges/dispatch` + Firestore (free tier) in production, with a local `.data/nudges.json` fallback in local dev so zero GCP setup is needed to run locally.
- **Voice Proxy Strategy:** Fastest direct prototype path—browser streams 16kHz PCM over `/api/live-ws` to Express, which proxies directly to `ai.live.connect({ model: 'gemini-3.8-live' })` using `GEMINI_API_KEY` from Cloud Run environment variables.
- **Verification Bar:** TypeScript strict mode + Zod runtime validation + **smoke tests only** per vertical slice.

---

## 2. Repository & Directory Structure

```text
elunch-musk/
├── package.json                 # npm workspaces: ["shared", "client", "server"]
├── Dockerfile                   # Multi-stage build: builds client + server, runs Express
├── shared/                      # Shared TypeScript types, Zod schemas & 10 starter recipes
│   ├── schemas.ts               # Recipe, WeeklyPlan, GroceryItem, UserSettings, WS messages
│   ├── recipes.ts               # ~10 curated solo-portion, ≤25 min tested starter recipes
│   └── grocery.ts               # Pure functions: plan rotation + deduplicated grocery merge
├── client/                      # Vite + React + TanStack PWA
│   ├── public/
│   │   ├── manifest.json        # PWA manifest (display: standalone)
│   │   ├── sw.js                # Minimal Service Worker (Web Push + notification click)
│   │   └── audio-processor.js   # AudioWorklet for 16kHz PCM mic capture
│   └── src/
│       ├── main.tsx
│       ├── router.tsx           # TanStack Router routes: /, /setup, /plan, /groceries, /cook/$recipeId
│       ├── store/localStore.ts  # Typed localStorage read/write helpers
│       ├── lib/
│       │   ├── wakeLock.ts      # Screen Wake Lock acquire/release + visibilitychange
│       │   ├── liveAudio.ts     # WebSocket client + 16kHz capture + 24kHz PCM playback queue
│       │   └── ics.ts           # Client-side recurring .ics calendar file generator
│       └── features/
│           ├── setup/           # Slice 1
│           ├── plan/            # Slice 1 + Slice 4 (AI Suggested Recipe modal)
│           ├── groceries/       # Slice 2 + Slice 5 (Nudge settings)
│           └── cook/            # Slice 3 (Hands-free Gemini Live cooking UI)
└── server/                      # Thin Node.js + Express + ws proxy
    └── src/
        ├── index.ts             # Express app + HTTP/WS upgrade + static client serving
        ├── routes/
        │   ├── health.ts        # GET /api/health
        │   ├── aiRecipe.ts      # POST /api/ai-recipe (max 3 questions → Recipe JSON)
        │   └── nudges.ts        # POST /api/nudges/subscribe & /api/nudges/dispatch
        ├── live/
        │   └── liveProxy.ts     # WS /api/live-ws ↔ Gemini Live (gemini-3.8-live)
        └── store/
            └── nudgeStore.ts    # Local JSON in dev, Firestore in Cloud Run
```

---

## 3. Shared Data Contracts (`shared/schemas.ts`)

All boundaries (localStorage, REST payloads, AI structured outputs, WebSocket control frames) are validated with **Zod**.

```ts
export const IngredientSchema = z.object({
  name: z.string(),               // normalized lowercase for merging, e.g. "scallions"
  quantity: z.number().positive(),
  unit: z.string(),               // e.g. "g", "tbsp", "stalks", "pcs"
  category: z.enum(["Produce", "Protein", "Pantry", "Dairy"]),
  substitutes: z.array(z.string()).default([]),
});

export const RecipeStepSchema = z.object({
  index: z.number().int().positive(),
  instruction: z.string(),        // atomic, ≤25 words, voice-friendly
  timerSeconds: z.number().int().positive().nullable(),
});

export const MacrosSchema = z.object({
  carbsGrams: z.number().nonnegative(),
  fatsGrams: z.number().nonnegative(),
  proteinGrams: z.number().nonnegative(),
});

export const RecipeSchema = z.object({
  id: z.string(),
  title: z.string(),
  activeMinutes: z.number().int().max(25),
  servings: z.literal(1),
  macros: MacrosSchema,
  source: z.enum(["curated", "ai"]),
  tags: z.array(z.string()),
  ingredients: z.array(IngredientSchema),
  steps: z.array(RecipeStepSchema),
});

export const UserSettingsSchema = z.object({
  shopDay: z.number().int().min(0).max(6),   // 0=Sun..6=Sat
  shopTime: z.string(),                      // "10:00"
  nudgeLeadHours: z.number().default(16),    // default: evening before
  mealsPerWeek: z.number().int().min(1).max(14).default(5),
  dietaryExclusions: z.array(z.string()).default([]),
  timezone: z.string(),
  email: z.string().email().optional(),
  pushEnabled: z.boolean().default(false),
});
```

LocalStorage keys (`elunch_v1_*`):
- `elunch_v1_settings`: `UserSettings`
- `elunch_v1_plan`: `{ weekStartIso, recipeIds[], newDishId, customRecipes: Recipe[] }`
- `elunch_v1_groceries`: `{ checkedOwned: string[], checkedInCart: string[], carriedOverMissing: string[] }`
- `elunch_v1_cooklog`: `Array<{ recipeId, title, cookedAtIso, macros: Macros, savedTimePulse?: "yes" | "somewhat" | "no" }>`

---

## 4. Vertical Slices & 2-Stream Parallel Execution Plan

**Slice 0** runs first on `main` (currently WIP — untouched below). From Slice 1 onward, work splits into **2 concurrent streams/branches** with strict file ownership so both streams build in parallel without stepping on each other's toes, converging at **2 explicit Merge Points**.

```mermaid
flowchart LR
    S0["Slice 0 (WIP on main)\nWalking Skeleton"] --> A1["Stream A (stream-a/planning)\nSlice 1A: Setup, 10 Recipes & Plan"]
    A1 --> A2["Stream A\nSlice 2A: Grocery Checklist"]
    S0 --> B1["Stream B (stream-b/voice)\nSlice 1B: Gemini Live Voice Cooking"]

    A2 --> MP1(("Merge Point 1\nCore Loop on main"))
    B1 --> MP1

    MP1 --> A3["Stream A (stream-a/ai-recipe)\nSlice 3A: AI 3-Q Recipe"]
    MP1 --> B3["Stream B (stream-b/nudges)\nSlice 3B: Pre-Shop Nudges"]

    A3 --> MP2(("Merge Point 2\nv1.0 MVP Complete"))
    B3 --> MP2

    MP2 --> S4["Post-MVP (v1.1)\nSlice 4: 3D Fridge/Pantry & Explodable Dishes"]
```

### Exclusive File Ownership Matrix (Zero-Conflict Rules)

| Phase | Stream A Owns (Do Not Touch from B) | Stream B Owns (Do Not Touch from A) | Merged at Gate |
| :--- | :--- | :--- | :--- |
| **Phase 1** | `shared/schemas.ts`, `shared/recipes.ts`, `shared/grocery.ts`, `client/src/store/localStore.ts`, `client/src/features/setup/`, `client/src/features/plan/`, `client/src/features/groceries/` | `server/src/live/`, `server/src/index.ts` (WS upgrade), `shared/liveSchemas.ts`, `client/public/audio-processor.js`, `client/src/lib/wakeLock.ts`, `client/src/lib/liveAudio.ts`, `client/src/features/cook/` | `client/src/router.tsx` (1-line route mount) + wire `cook/` to `localStore` & `recipes.ts` |
| **Phase 2** | `server/src/routes/aiRecipe.ts`, `client/src/features/plan/AiRecipeModal.tsx`, `client/src/features/plan/` | `server/src/routes/nudges.ts`, `server/src/store/nudgeStore.ts`, `client/public/sw.js`, `client/src/lib/ics.ts`, `client/src/features/nudges/` | `server/src/index.ts` (mount both routers) + render `<NudgeSettingsCard />` in `/setup` |

---

### Slice 0: Walking Skeleton & Cloud Run Pipeline
**Goal:** Stand up the monorepo, PWA shell, Express server, and Cloud Run deployment so every subsequent slice can be tested on a real phone over HTTPS.

**Scope:**
- Initialize npm workspaces (`shared`, `client`, `server`) with TypeScript strict mode.
- Client: Vite + React + Tailwind + TanStack Router + TanStack Query + `manifest.json` + stub `sw.js`.
- Server: Express serving `GET /api/health` (`{ ok: true, ts }`) and static files from `client/dist` with SPA fallback.
- Multi-stage `Dockerfile` + `deploy.sh` script for `gcloud run deploy`.

**Smoke Test (Slice 0):**
1. Run `npm run dev` locally → open `http://localhost:5173`, confirm app renders and `GET /api/health` returns `200`.
2. Deploy to Cloud Run → open HTTPS URL on mobile phone, confirm installable PWA banner/manifest is valid.

---

## Phase 1 — Parallel Core Build (Branch Both Streams from Slice 0 on `main`)

### Stream A (`branch: stream-a/planning`) — Weekly Plan & Groceries (Client + Shared Data)

#### Slice 1A: Zero-Login Setup, 10 Starter Recipes & Weekly Plan
**Goal:** Deliver the core weekly planning loop and novelty mechanic (PRD FR-1, FR-2.1–FR-2.3).

**Scope:**
- Define domain Zod schemas in `shared/schemas.ts` and typed `localStorage` helpers in `client/src/store/localStore.ts`.
- Author `shared/recipes.ts` with **10 tested, solo-portion, ≤25 min recipes** sharing an overlapping pantry backbone (to protect food-waste and spend guardrails), each with explicit per-serving **`macros` (`carbsGrams`, `fatsGrams`, `proteinGrams`)**.
- Implement `shared/grocery.ts` plan generator:
  - Filters out dietary exclusions and recipes cooked in the last 7 days.
  - Picks `mealsPerWeek` recipes, explicitly tagging **1 un-cooked recipe as `newDishId`**.
- Client `/setup` route: ≤2-minute zero-login form (shop day/time, meal count, dietary exclusions) saved to `localStorage`.
- Client `/plan` route: displays this week's meals with per-meal macro pills (`C / F / P` in grams), daily/weekly cooked macro summary (reads `elunch_v1_cooklog`), highlights the **New Dish** card with **"Keep"** / **"Opt Out & Swap"** (immediately swaps to another recipe without repeat), and links each dish to `/cook/$recipeId`.

**Smoke Test (Slice 1A):**
1. Fresh browser session → complete `/setup` in <2 min → lands on `/plan` with configured meal count, per-meal `C/F/P` macros, and 1 highlighted New Dish.
2. Click **"Opt Out & Swap"** → New Dish swaps cleanly; reload page → plan persists in `localStorage`.

---

#### Slice 2A: Deduplicated Grocery Checklist & Pantry Check-Off
**Goal:** Deliver the pre-shop grocery checklist so users only buy what they actually need (PRD FR-3.1, FR-3.2).

**Scope:**
- Implement `mergeIngredients(recipes, carriedOverMissing)` in `shared/grocery.ts`:
  - Deduplicates by normalized `(name, unit)`, sums quantities, and groups by `Produce | Protein | Dairy | Pantry`.
  - Appends any `carriedOverMissing` items flagged during prior cook sessions.
- Client `/groceries` route:
  - Tap an item to toggle **"Already have"** (strikes through & sinks to bottom) or **"In cart"** while shopping.
  - Shows a clean count badge (`X items left to buy`).
  - Automatically updates whenever the weekly plan changes (e.g., after swapping the new dish).

**Smoke Test (Slice 2A):**
1. Verify two recipes sharing an ingredient (e.g., `scallions` + `garlic`) merge into single summed rows.
2. Tap 3 items as "Already have", swap a dish on `/plan`, return to `/groceries` → list recalculates while preserving "Already have" state for unchanged ingredients.

---

### Stream B (`branch: stream-b/voice`) — Real-Time Voice Engine (Server + Audio/Cook UI)

> **Parallelism Isolation Rule:** Stream B runs concurrently with Slices 1A & 2A without waiting for `shared/recipes.ts` or `localStore.ts`. It defines its WS message schemas in `shared/liveSchemas.ts`, uses a single self-contained `client/src/features/cook/sampleRecipe.ts` fixture matching Section 3's `Recipe` shape, and exposes clean `onFlagMissingIngredient(itemName)` and `onCompleteCooking(recipe, pulse)` callbacks for Merge Point 1.

#### Slice 1B: Hands-Free Voice Cooking via Gemini Live (`gemini-3.8-live`)
**Goal:** De-risk the core UX bet in parallel—cook a full dish hands-free without unlocking the phone (PRD FR-4, FR-5).

**Scope:**
- **Server (`server/src/live/liveProxy.ts`):**
  - Attach `ws` server to Express HTTP server at `/api/live-ws`.
  - On client `{ type: "start", recipe }` JSON message:
    - Open Gemini Live session via `@google/genai` (`ai.live.connect({ model: "gemini-3.8-live", config })`).
    - `config`:
      - `responseModalities: ["audio"]`
      - `systemInstruction`: concise kitchen sous-chef persona grounded in the exact `recipe` JSON including its `macros` (1–3 short spoken sentences per turn; proactively offer pantry substitutions if user says an ingredient is missing and answer macro questions hands-free).
      - `tools`: declare 4 async tools with `behavior: "NON_BLOCKING"`:
        1. `set_timer({ label: string, durationSeconds: number })`
        2. `update_step({ stepNumber: number })`
        3. `flag_missing_ingredient({ itemName: string })`
        4. `complete_cooking({})` — marks the dish cooked hands-free when the user finishes, logs macros, and releases Wake Lock.
    - Forward binary audio chunks from browser → `session.sendRealtimeInput({ audio: { data: base64, mimeType: "audio/pcm;rate=16000" } })`.
    - Forward Gemini `inlineData` PCM (24kHz) → binary frames to browser.
    - Forward `serverContent.interrupted === true` → `{ type: "interrupted" }` JSON frame to browser.
    - Forward `toolCall` events → `{ type: "tool_call", name, args }` to browser and immediately return `toolResponse` to Gemini so voice never stalls.
    - Enforce safety timeout: auto-close session after 45 min max or 10 min of silence.
- **Client (`client/src/features/cook/` & `lib/liveAudio.ts`):**
  - Tap **"Start Cooking"** once → acquires **Screen Wake Lock** (`wakeLock.ts`) + `getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })` + opens `/api/live-ws`.
  - `AudioWorklet` downsamples mic input to 16kHz 16-bit mono PCM and streams over WS; Web Audio playback queue schedules incoming 24kHz PCM chunks and **flushes immediately** on `{ type: "interrupted" }`.
  - Minimalist glanceable UI (strictly voice-led, not a scrollable recipe):
    - Dish title, huge `Step X / N` badge, live voice state ring (`Listening / Speaking`), active countdown timers (with Web Audio chime on completion).
    - Noisy-kitchen fallback bar: oversized **Push-to-Talk / Mute**, **Next Step** (sends `{ type: "text", text: "Next step" }`), and **End & Mark Cooked**.
  - Emits `onFlagMissingIngredient(itemName)` (toast in standalone mode) and `onCompleteCooking(recipe, savedTimePulse)` (shows optional 1-tap **"Saved time?"** pulse).

**Smoke Test (Slice 1B — Standalone):**
1. Open `/cook/sample` on a real mobile phone over Cloud Run HTTPS and tap **"Start Cooking"**.
2. Do not touch the phone: say *"Next step"*, interrupt Gemini mid-sentence with *"Wait, how much garlic?"*, ask *"How much protein is in this?"*, say *"I'm out of scallions"*, say *"Set a 10-second timer"*, and say *"We're done"*.
3. Confirm: screen stays awake, barge-in stops audio cleanly, timer chimes at 0s, missing-item toast fires, and completion callback triggers cleanly.

---

### 🔀 Merge Point 1: Core Loop Integration (`stream-a/planning` + `stream-b/voice` → `main`)
**When:** Once **Slice 2A** and **Slice 1B** both pass their standalone smoke tests.  
**Merge Order:** Merge `stream-a/planning` into `main` first, then merge `stream-b/voice` into `main`.

**Integration Wiring (~15 min):**
1. Register `/cook/$recipeId` in `client/src/router.tsx` alongside `/setup`, `/plan`, `/groceries`.
2. Replace `sampleRecipe.ts` in `/cook/$recipeId` with recipe lookup from `shared/recipes.ts` + `localStore` custom recipes.
3. Wire `onFlagMissingIngredient` → `localStore.addCarriedOverMissing()` and `onCompleteCooking` → `localStore.logCookedMeal(macros, pulse)`.

**Merge Point 1 Verification (Dogfoodable Core Loop):**
- End-to-end on mobile Cloud Run HTTPS: Setup → Plan → Groceries → tap a planned dish → cook hands-free with Gemini Live → flag a missing ingredient → finish dish → confirm missing item appears on `/groceries` and cooked meal's `C/F/P` macros update on `/plan`.

---

## Phase 2 — Parallel Feature Completion (Branch Both Streams from Merge Point 1 on `main`)

### Stream A (`branch: stream-a/ai-recipe`) — Slice 3A: "AI Suggested Recipe" (Max 3 Questions)
**Goal:** Deliver the on-demand novelty button capped at 3 AI-generated preference questions (PRD FR-2.4).

**Scope:**
- **Server (`server/src/routes/aiRecipe.ts`):**
  - `POST /api/ai-recipe` accepting `{ answers: Array<{ question: string, answer: string }>, dietaryExclusions: string[], existingTitles: string[] }`.
  - Uses `@google/genai` (`ai.interactions.create`) with **`gemini-4-hydrogen`** and strict structured JSON output:
    - If `answers.length < 3`, model returns `{ status: "question", question: string, quickChips: string[] }` (short question + 3–4 tappable chips for mobile speed) OR may finalize early if confident.
    - When `answers.length === 3`, prompt **forces** `{ status: "recipe", recipe: Recipe }` constrained to: `servings: 1`, `activeMinutes <= 25`, `<= 8` everyday ingredients, required per-serving `macros` (`carbsGrams`, `fatsGrams`, `proteinGrams`), and atomic voice-friendly steps.
    - Server validates output with `RecipeSchema.parse(...)` before returning.
- **Client (`client/src/features/plan/AiRecipeModal.tsx`):**
  - **"AI Suggested Recipe"** button on `/plan` opens a compact modal with a `Question X of 3` progress indicator, tappable quick chips + free-text input.
  - Preview card shows the generated recipe (including `C/F/P` macros) with **"Add to This Week"** (or **"Replace a Meal"**) → saves into `customRecipes`, updates `/plan`, and immediately merges its ingredients into `/groceries`.

**Smoke Test (Slice 3A):**
1. Tap **"AI Suggested Recipe"** on `/plan`, answer 3 questions (confirm it never asks a 4th).
2. Accept the returned recipe → verify it appears on `/plan` with `C/F/P` macros, its ingredients merge into `/groceries`, and tapping it opens a working Slice 1B voice cooking session.

---

### Stream B (`branch: stream-b/nudges`) — Slice 3B: Pre-Shop Nudges (Web Push + Resend Email + `.ics` Fallback)
**Goal:** Close the weekly timing loop so the phone pings *before* the user shops—including on iOS Safari (PRD FR-3.3).

**Scope:**
- **Client (`lib/ics.ts` + `client/src/features/nudges/NudgeSettingsCard.tsx`):**
  - Build a self-contained `<NudgeSettingsCard />` component (plus a standalone test route `/nudges-preview` if desired before Merge Point 2) so Stream B doesn't touch `/setup` or `/groceries` until merge:
  - **`.ics` download:** Generates a weekly recurring `VCALENDAR` file at `(shopDay, shopTime - nudgeLeadHours)` with the app URL (`/plan`) in the event description (works on iOS/Android with zero server dependency).
  - **Web Push:** Requests `Notification.requestPermission()`, subscribes via Service Worker `pushManager.subscribe` (VAPID public key), and posts subscription + schedule to `POST /api/nudges/subscribe`.
  - **Email (Resend):** Optional email input posts `{ email, shopDay, shopTime, nudgeLeadHours, timezone }` to `POST /api/nudges/subscribe`.
- **Server (`server/src/routes/nudges.ts` & `store/nudgeStore.ts`):**
  - `POST /api/nudges/subscribe`: saves schedule to Firestore (`nudge_schedules` collection in Cloud Run; `.data/nudges.json` locally).
  - `POST /api/nudges/dispatch` (protected by a simple shared header `X-Cron-Secret`): checks schedules due in the current hour and sends:
    - Web Push via `web-push` (payload opens `/plan` on tap via `sw.js` so the user can review/swap their weekly plan and tap straight into `/groceries`).
    - Email via **Resend REST API** with a concise subject (*"Time to review your E-lunch Musk weekly plan & groceries"*) and direct link to `/plan`.
- **GCP Ops:** Create 1 Google Cloud Scheduler job hitting `POST https://<cloud-run-url>/api/nudges/dispatch` every hour (`0 * * * *`).

**Smoke Test (Slice 3B):**
1. Download `.ics` on iOS/macOS and verify recurring weekly reminder imports at the right time.
2. Register test email + Web Push, manually invoke `POST /api/nudges/dispatch` with `X-Cron-Secret`, and confirm both the Resend email and Web Push notification arrive and deep-link to `/plan`.

---

### 🔀 Merge Point 2: v1.0 MVP Feature Complete (`stream-a/ai-recipe` + `stream-b/nudges` → `main`)
**When:** Once **Slice 3A** and **Slice 3B** both pass their smoke tests.

**Integration Wiring (~10 min):**
1. Mount both `/api/ai-recipe` and `/api/nudges/*` routers in `server/src/index.ts`.
2. Embed `<NudgeSettingsCard />` inside `/setup` (and optional reminder controls on `/groceries`).
3. Deploy final v1.0 container to Cloud Run and enable the hourly Cloud Scheduler job → ready for **Phase 1 Solo Dogfooding** and **Phase 2 3-Person Validation**.

---

## Phase 3 — Post-MVP Slice (After Merge Point 2)

### Slice 4 (Post-MVP): Interactive 3D Kitchen (Fridge/Pantry) & Explodable 3D Dishes
**Goal:** Elevate the app's skeuomorphic, tactile identity with spatial 3D views for kitchen inventory checking and layered dish inspection—sharing 100% of the existing state and shopping list logic (PRD Section 10; design exploration in [UI-IDEAS.md](./UI-IDEAS.md)).

**Scope:**
- **3D Rendering Stack:** Vanilla Three.js (`three` + `OrbitControls` in lazy-loaded React wrappers via `React.lazy` — zero React 19 peer-dep risk, small bundle, fast deterministic raycasting; locked in `Q.md` EQ6).
- **Groceries 3D Mode (`client/src/features/groceries/Kitchen3DView.tsx`):**
  - Add a **List Mode | 3D Mode** segmented tab toggle at the top of the Kitchen Check section in `GroceriesPage.tsx`.
  - Render an open-door **3D Fridge** (top/cold zones: Produce, Protein, Dairy) and an open-door **3D Pantry Cupboard** (dry shelves: Pantry items) with stylized low-poly procedural ingredient meshes (`client/src/lib/three/kitchenMeshes.ts`) placed cleanly on shelves.
  - Camera preset pills: **`Fridge` | `Pantry` | `Both`** (defaulting to **`Fridge`** on mobile for big tap targets) + 1-tap **"Mark All Have" / "Reset"** toolbar helper.
  - **Click-to-Toggle (`Have` ↔ `Buy`):**
    - Clicking any 3D item calls the exact same `handleToggleOwned(item.key)` handler as List Mode.
    - Items marked **Don't have / Buy** render **grayed out and translucent** (`opacity: 0.35`, desaturated material) to visually signal missing stock; items marked **Have** render solid and full-color.
  - **Hover Label:** Pointer hover (and tap-highlight on touch) displays a crisp floating HTML overlay pill with the ingredient's name, quantity, and current Have/Buy state.
  - **Live Sync:** Toggling items in 3D Mode immediately updates the **Shopping List notepad** and spend estimate below.
- **Explodable 3D Dishes (`client/src/features/plan/ExplodableDish3D.tsx`):**
  - Add a **"3D Layers"** toggle on dish cards (`/plan` carousel and `/cook/$recipeId` pre-cook glance).
  - Dynamically decompose all 10 starter recipes **and AI-generated recipes** (`client/src/lib/three/dishLayers.ts`) into 3–5 ordered culinary layers (Base → Protein → Greens → Sauce/Garnish) with both a **1-tap Explode / Assemble** toggle AND a smooth **`0%–100%` scrub slider**.
  - In exploded state, render clean floating callout labels showing each layer's ingredients and macro contribution (`C / F / P`).
- **Performance & Fallback Guardrails:**
  - Lazy-load the 3D chunk only when the user taps **3D Mode** or **3D Layers**.
  - Graceful fallback to List Mode / 2D photo if WebGL is unavailable or `prefers-reduced-motion` is enabled.

**Smoke Test (Slice 4 — Post-MVP):**
1. On `/groceries`, switch from **List Mode** to **3D Mode** → open Fridge & Pantry render smoothly; hover an item to confirm floating name label; click an item to confirm it turns grayed-out & translucent and immediately appears/updates in the Shopping List notepad below.
2. Switch back to **List Mode** → confirm the exact same Have/Buy state is preserved.
3. On `/plan`, open a dish's **3D Layers** view and toggle **Explode ↔ Assemble** → confirm ingredient layers smoothly separate with readable labels and collapse cleanly back into the plated dish.

---

## 5. API & WebSocket Protocol Summary

| Endpoint / Channel | Method | Request | Response |
| :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | — | `{ ok: true, ts: string }` |
| `/api/ai-recipe` | `POST` | `{ answers[], dietaryExclusions[], existingTitles[] }` | `{ status: "question", question, quickChips[] }` or `{ status: "recipe", recipe: Recipe }` |
| `/api/nudges/subscribe` | `POST` | `{ deviceId, schedule, pushSubscription?, email? }` | `{ ok: true }` |
| `/api/nudges/dispatch` | `POST` | Header `X-Cron-Secret` | `{ sentPush: number, sentEmail: number }` |
| `/api/live-ws` | `WS` | Client → Server: `{ type: "start", recipe }`, `{ type: "text", text }`, binary `16kHz PCM` | Server → Client: `{ type: "ready" }`, `{ type: "interrupted" }`, `{ type: "tool_call", name, args }`, `{ type: "error", message }`, binary `24kHz PCM` |

---

## 6. Cloud Run Deployment & Operational Config

### Required Environment Variables (Cloud Run)
- `GEMINI_API_KEY` — Google Gemini API key (for `gemini-3.8-live` and `gemini-4-hydrogen`).
- `RESEND_API_KEY` — Resend API key for email fallback nudges.
- `RESEND_FROM_EMAIL` — Verified sender address (or Resend onboarding sender for prototype).
- `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` — For Web Push.
- `CRON_SECRET` — Shared secret header for Cloud Scheduler `/api/nudges/dispatch`.
- `APP_BASE_URL` — Public Cloud Run HTTPS URL (used in email/push deep links).

### Cloud Run Service Flags
```bash
gcloud run deploy elunch-musk \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --timeout 3600 \
  --session-affinity \
  --min-instances 0 \
  --max-instances 3
```
- `--timeout 3600`: keeps Gemini Live WebSocket sessions alive for up to 60 minutes (covers any 25–45 min cook session).
- `--min-instances 0`: scales to zero when idle so prototype hosting cost stays near \$0.

---

## 7. Smoke Test Checklist (Definition of Done)

| Stream / Gate | Slice | Smoke Test Verification | Pass? |
| :--- | :--- | :--- | :---: |
| **Foundation** | **Slice 0** *(WIP)* | Local dev & Cloud Run HTTPS load + `/api/health` `200` + valid PWA manifest | ☐ |
| **Stream A (P1)** | **Slice 1A** | Setup completes in <2 min; weekly plan shows 1 New Dish & per-meal macros (`C/F/P`); Opt Out swaps & persists on reload | ☐ |
| **Stream A (P1)** | **Slice 2A** | Shared ingredients merge accurately; "Already have" state persists across reloads & plan swaps | ☐ |
| **Stream B (P1)** | **Slice 1B** | Real phone hands-free cook via `gemini-3.8-live` on `/cook/sample`: Wake Lock holds, barge-in interrupts audio, timer chimes, missing-item & `complete_cooking` callbacks fire | ☐ |
| **🔀 Gate 1** | **Merge Point 1** | End-to-end on `main`: Plan → Groceries → Voice Cook real recipe → missing item carries to `/groceries` & cooked meal logs `C/F/P` macros on `/plan` | ☐ |
| **Stream A (P2)** | **Slice 3A** | "AI Suggested Recipe" asks ≤3 questions, returns valid ≤25-min recipe with `C/F/P` macros, merges into `/groceries`, cooks via Slice 1B | ☐ |
| **Stream B (P2)** | **Slice 3B** | `.ics` imports cleanly; manual `/api/nudges/dispatch` delivers Resend email + Web Push deep-linking to `/plan` | ☐ |
| **🔀 Gate 2** | **Merge Point 2** | Both routers mounted, `<NudgeSettingsCard />` live in `/setup`, Cloud Run + Cloud Scheduler active (v1.0 MVP ready for dogfooding) | ☐ |
| **Post-MVP** | **Slice 4** | `/groceries` List ↔ 3D Mode toggle syncs Have/Buy (translucent/grayed + hover labels) with Shopping List; `/plan` 3D dish Explode ↔ Assemble works smoothly | ☐ |
