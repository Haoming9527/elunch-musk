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
