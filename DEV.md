# Developer Guide: E-lunch Musk

Living guide for running, building, deploying, and manually testing E-lunch Musk. Expand the **Manual Testing** section as each vertical slice from [IMPL.md](./IMPL.md) is implemented.

---

## How to Run the App

### Prerequisites
- Node.js 22+ and npm (workspaces: `shared`, `client`, `server`)
- Run `npm install` at the repository root after pulling new dependencies

### Option A: Local Development (Vite HMR + Express API)
> **Port note:** The Vite dev server (`client/vite.config.ts`) proxies `/api` requests (including WebSockets) to `http://localhost:8080`. Ensure port `8080` is free (`lsof -i :8080`) before starting.

```bash
npm run dev
```

- **Frontend (Vite PWA):** `http://localhost:5173`
- **Backend (Express API):** `http://localhost:8080`

### Option B: Local Production Mode (Single Express Server)
Builds `shared`, `client`, and `server`, then serves both the static PWA bundle (`client/dist`) and `/api/*` from a single Express process (matching Cloud Run):

```bash
npm run build
PORT=8090 npm start
```

- Open `http://localhost:8090`

### Option C: Docker & Google Cloud Run

1. **Run locally in Docker** (requires Docker / OrbStack running):
   ```bash
   docker build -t elunch-musk:local .
   docker run --rm -p 8090:8080 elunch-musk:local
   ```
   Open `http://localhost:8090`.

2. **Deploy to Google Cloud Run** using `deploy.sh`:
   ```bash
   GCP_PROJECT=<your-gcp-project-id> ./deploy.sh
   ```
   Optional overrides: `REGION=asia-southeast1` (default).

### Useful Verification Commands
```bash
npm run typecheck   # Strict tsc --noEmit across shared, client, server
npm run build       # Full build: shared -> client -> server
```

### Data Scripts: Singapore Grocery & Nutrition Catalog (Exa)
A pre-fetched snapshot of 56 meal-prep ingredients (FairPrice, Shopee SG, Lazada SG, RedMart SGD prices + normalized `pricePer100gSgd`) lives in `output/meal-prep-foods.json`.

To refresh or enrich the catalog using `scripts/fetch-meal-prep-foods.mjs`:
1. Copy `.env.example` to `.env` and set `EXA_API_KEY=<your-exa-api-key>`.
2. Run the fetcher:
   ```bash
   # Preview ingredient queue without calling Exa
   node scripts/fetch-meal-prep-foods.mjs --dry-run

   # Fetch vendor listings & SGD prices (supports --category, --limit, --vendors)
   node scripts/fetch-meal-prep-foods.mjs --category proteins --limit 3

   # Enrich existing output/meal-prep-foods.json with per-100g macros
   node scripts/fetch-meal-prep-foods.mjs --macros-only

   # Recompute normalized pricePer100gSgd offline (no API key needed)
   node scripts/fetch-meal-prep-foods.mjs --normalize-only
   ```

---

## Manual Testing

Run the relevant slice checklists below whenever a new vertical slice is implemented or before merging a slice branch.

### Slice 0: Walking Skeleton & Cloud Run Pipeline

#### 1. Local Dev & Live API Health (`npm run dev`)
- [ ] Open `http://localhost:5173` in Chrome/Safari.
  - **Expected:** E-lunch Musk mobile-first shell renders with header, bottom nav (`Plan`, `Groceries`, `Setup`), and a live **API Health** badge showing healthy (fetched from `GET /api/health` via Vite proxy).
- [ ] Verify in DevTools Network tab that `GET /api/health` returns HTTP `200` with JSON `{ "ok": true, "ts": "<ISO timestamp>" }`.
- [ ] Navigate through all shell routes via bottom nav and direct URLs:
  - `/`
  - `/setup`
  - `/plan`
  - `/groceries`
  - `/cook/test-recipe`
  - **Expected:** Each route renders cleanly with zero console errors.

#### 2. Production Single-Server & SPA Fallback (`npm run build && PORT=8090 npm start`)
- [ ] Open `http://localhost:8090` — app renders identically to dev and the API Health badge turns healthy.
- [ ] Hard-refresh directly on `http://localhost:8090/plan` and `http://localhost:8090/cook/demo`.
  - **Expected:** Returns `200` HTML (SPA fallback works; no Express `Cannot GET` 404).
- [ ] Visit `http://localhost:8090/api/does-not-exist`.
  - **Expected:** Returns HTTP `404` JSON `{ "error": "Not found" }` (does *not* fall back to `index.html`).

#### 3. PWA Manifest & Service Worker (Chrome DevTools → **Application** tab)
- [ ] **Manifest:** Confirm `/manifest.json` loads with name `"E-lunch Musk"`, `display: "standalone"`, and valid icon assets (note: Chrome/Android installability checks expect `192x192` and `512x512` PNG/WebP icons if strict installability is tested).
- [ ] **Service Workers:** Confirm `/sw.js` registers and reaches **activated and is running**.
- [ ] **Mobile Viewport Check:** Toggle Device Toolbar (e.g., iPhone 14 / Pixel 7) and verify layout fits cleanly with no horizontal overflow.

#### 4. Container & Cloud Run Smoke Test
- [ ] Run `docker build` + `docker run --rm -p 8090:8080 elunch-musk:local` and repeat section **2** against `http://localhost:8090`.
- [ ] Run `./deploy.sh`, open the returned Cloud Run `https://*.run.app` URL on a physical mobile phone, verify `/api/health` returns `200`, and confirm the PWA **Add to Home Screen / Install** prompt works.

---

### Slice 1A: Zero-Login Setup, 10 Starter Recipes & Weekly Plan

#### 1. Fresh-Session Setup (<2 Minutes, Zero Login)
- [ ] Open `http://localhost:5173` in a fresh Incognito/Private window (or clear `localStorage` keys `elunch_v1_*`).
- [ ] Navigate to `/setup` (via Home CTA or bottom nav).
- [ ] Confirm **Meals per week** defaults to `3` (and can be adjusted via stepper or `2 / 3 / 5 / 7` presets).
- [ ] Pick a shop day, shop time, meals per week (`N`), and optionally toggle 1–2 dietary exclusions, then submit.
  - **Expected:** Completes in <2 minutes with no login prompt, prepopulates Week 1 with `N` randomly chosen dishes saved in `localStorage`, and lands on `/plan`.

#### 2. Weekly Plan, Macro Chart & Swap Carousels (`/plan`)
- [ ] Confirm `/plan` displays `N` dish cards with overhead dish photos, active time (`≤25m`), and icon-enhanced `C / F / P` macro pills.
- [ ] Confirm the **Cooked Macros** section renders the SVG donut chart + proportion bar with `Today` / `Week` / `Planned` toggle.
- [ ] On the highlighted **New Dish** card, swipe or click `‹` / `›` through the carousel options and click **"Pick This Dish"** on a different option.
  - **Expected:** The New Dish swaps immediately with no duplicates; clicking **"Keep"** marks it kept.
- [ ] On any other dish card in the week, click **"Swap"** to open its horizontal photo carousel and tap a replacement dish.
  - **Expected:** That dish slot swaps cleanly with no duplicates.
- [ ] Reload the page (`Cmd+R` / `F5`).
  - **Expected:** The exact weekly plan (including all swapped/kept dishes) persists from `localStorage`.

#### 3. Dietary Exclusions & Cook Route Link
- [ ] Return to `/setup`, verify your saved preferences are pre-populated, toggle `Vegetarian`, and save.
  - **Expected:** `/plan` regenerates with only vegetarian-compatible dishes (no chicken/seafood/meat).
- [ ] Tap any dish's **"Start Cooking"** / card link.
  - **Expected:** Navigates to `/cook/<recipeId>` displaying that recipe's actual title and macros.

---

### Slice 2A: Deduplicated Grocery Checklist & Pantry Check-Off

#### 1. Deduplication & Fridge / Pantry Grouping (`/groceries`)
- [ ] With a weekly plan active (e.g., 3+ dishes sharing `garlic`, `scallions`, or `soy sauce`), open `/groceries`.
  - **Expected:** Shared ingredients merge into single summed rows grouped under **🧊 Fridge** and **🫙 Pantry** (no checkboxes), with a **`X to buy`** count badge and estimated SGD spend pill.

#### 2. Have / Buy Toggle Switch & Plan Swap Persistence
- [ ] Flip the **Have / Buy** toggle switch to **Have** (left) on 3 items.
  - **Expected:** Those items strike through, sink to the bottom of their Fridge/Pantry section, disappear from the **🛒 Shopping List** at the bottom, and decrement the **`X to buy`** count.
- [ ] Go to `/plan`, swap one dish via the carousel or **Swap** button, and return to `/groceries`.
  - **Expected:** Ingredient quantities recalculate for the updated plan while preserving **Have** state for unchanged ingredients.
- [ ] Reload the page (`Cmd+R` / `F5`).
  - **Expected:** Have/Buy states and any added missing items persist from `localStorage`.

#### 3. Bottom Shopping List, Singapore Vendor Pricing & Carried-Over Items
- [ ] Scroll to the **🛒 Shopping List** section at the bottom of `/groceries`.
  - **Expected:** Lists only items currently set to **Buy** with quantities and SG price pills (`~S$3.00 · FairPrice ▾`).
- [ ] Tap an SGD price pill on a Shopping List item.
  - **Expected:** Expands vendor offers (FairPrice, RedMart, Shopee SG, Lazada SG) with real SGD prices and direct external links from `output/meal-prep-foods.json`.
- [ ] Add an item via the quick **"+ Add item"** bar and confirm it appears in Fridge/Pantry + the bottom Shopping List and persists across reloads.

---

### Slice 3A: "AI Suggested Recipe" (Max 3 Questions)

> **Prerequisite:** Set `GEMINI_API_KEY` in `.env` (or your shell) before running `npm run dev`.

#### 1. 3-Question Flow (`POST /api/ai-recipe` + Modal on `/plan`)
- [ ] Open `/plan` and tap **"✨ AI Recipe"**.
  - **Expected:** Modal opens showing `Question 1 of 3` with tappable quick chips and a free-text input.
- [ ] Answer up to 3 questions (using quick chips or custom text).
  - **Expected:** Never asks a 4th question; returns a generated solo-portion (`≤25 min`, `≤8` ingredients) recipe preview card with `C / F / P` macro pills.

#### 2. Add / Replace, Groceries Merge & Voice Cook Integration
- [ ] Click **"Add to This Week"** (or **"Replace a Meal"** and pick an existing dish).
  - **Expected:** Recipe appears on `/plan` with `C / F / P` macros and persists across reload (`elunch_v1_plan.customRecipes`).
- [ ] Open `/groceries`.
  - **Expected:** The AI recipe's ingredients are immediately merged into Fridge/Pantry and the bottom Shopping List.
- [ ] Tap **Cook →** on the AI recipe card.
  - **Expected:** Opens `/cook/<ai-recipe-id>` with a working Slice 1B voice cooking session.

---

### Slice 4 (Post-MVP): Interactive 3D Kitchen & Explodable 3D Dishes

#### 1. Groceries 3D Mode (`/groceries`)
- [ ] Open `/groceries` and switch from **List Mode** to **3D Mode** via the segmented tab toggle.
  - **Expected:** Lazy-loads Three.js cleanly and displays the open **3D Fridge** (default camera preset) with stylized low-poly ingredients on shelves.
- [ ] Switch camera presets between **Fridge**, **Pantry**, and **Both**, and gently drag to tilt/orbit.
  - **Expected:** Camera glides smoothly between Fridge, Pantry, and Both without clipping behind the walls.
- [ ] Hover (or tap) any 3D ingredient.
  - **Expected:** Item lifts slightly and displays a floating pill with its name, quantity, and `Have` / `Buy` badge.
- [ ] Click/tap a 3D item to toggle its stock state.
  - **Expected:** Toggles between solid full-color (**Have**) and desaturated translucent ghost (**Buy**), immediately updating the **Shopping List notepad** below.
- [ ] Test **"Mark All Have"** / **"Reset All Buy"** in the 3D toolbar, then switch back to **List Mode**.
  - **Expected:** Exact same Have/Buy states are preserved in List Mode and across page reloads.

#### 2. Explodable 3D Dishes (`/plan` & `/cook/$recipeId`)
- [ ] On `/plan`, tap **"3D Layers"** on the top dish carousel card.
  - **Expected:** Renders the dish's 3–5 culinary layers inside a 3D ceramic bowl.
- [ ] Test both the **1-tap Explode / Assemble** button and the **`0%–100%` scrub slider**.
  - **Expected:** Layers separate smoothly along the Y axis, displaying floating ingredient + `C / F / P` macro labels when exploded, and work for both starter recipes and AI-generated recipes.
- [ ] Open `/cook/<recipeId>` and toggle **"3D Layers"** on the pre-cook header.
  - **Expected:** Explodable 3D dish renders cleanly above the voice cooking controls.




## Weekly pre-shop reminders

On `/setup`, select a shopping day, time and reminder lead. Download the calendar
event or enable browser notifications. On iOS use the Home Screen app for push.
Notification taps and calendar events open `/plan`.

Set a stable VAPID key pair in the server environment (`VAPID_PUBLIC_KEY` and
`VAPID_PRIVATE_KEY`). Generate a pair with `npx --no-install web-push generate-vapid-keys`.
Set `VAPID_SUBJECT` to the service's HTTPS contact URL and `CRON_SECRET` to a random secret.
Local development stores subscriptions in the ignored `.data/nudges.json`.
Cloud Run uses the configured Firestore database and the `nudge_schedules` collection.
The runtime service account needs Firestore read/write access.

Deploy the reminder routes and keys before activating the hourly Scheduler HTTP job.
Use `0 * * * *` in UTC, method POST, the service URL plus `/api/nudges/dispatch`,
and an `X-Cron-Secret` header containing the same server secret. Configure retries
within the hour. Keep the VAPID private key and cron secret out of Git.

Run `npm run build -w shared` followed by `npm run nudges:check -w server` for an
isolated smoke test with a temporary store and simulated push transport.

