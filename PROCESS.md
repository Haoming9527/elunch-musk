# E-lunch Musk — Build Process (`PROCESS.md`)

This document captures how **E-lunch Musk** was conceived, specified, architected, and built—moving from initial product thinking to parallel engineering streams and launch assets.

---

## Process Overview

```mermaid
flowchart TD
    P1["1. Product Brief\nIDG Product Thinking Process -> BRIEF.md"] --> P2["2. Grill-Me Q&A\nStructured Discovery -> Q.md"]
    P2 --> P3["3. Product Requirements Doc\nGemini 4 Neon (VP of Product) -> PRD.md"]
    P3 --> P4["4. Implementation Plan\nGemini 4 Neon (VP of Engineering) -> IMPL.md"]
    P4 --> P5["5. Build Slice 0\nNeon Swarm -> Initial Codebase"]
    P5 --> P6["6. Rejig Implementation Plan\nRefactor 1 Sequential Stream -> 2 Parallel Workstreams"]

    P6 --> SA1["Stream A (Teammate 1)\nSlice 1A & 2A: Setup, Recipes, Plan & Groceries"]
    P6 --> SB1["Stream B (Teammate 2)\nSlice 1B: Gemini Live Voice Cooking"]

    SA1 --> MP1(("Merge Interval 1\nCore Loop on main"))
    SB1 --> MP1

    MP1 --> SA2["Stream A (Teammate 1)\nSlice 3A: AI 3-Q Suggested Recipe"]
    MP1 --> SB2["Stream B (Teammate 2)\nSlice 3B: Pre-Shop Nudges"]

    SA2 --> MP2(("Merge Interval 2\nv1.0 MVP Complete"))
    SB2 --> MP2

    P5 -. "In Parallel (Launch Track)" .-> GTM1["Create Landing Page"]
    P5 -. "In Parallel (Launch Track)" .-> GTM2["Record Marketing Video"]
```

---

## Phase-by-Phase Breakdown

### 1. Product Brief — IDG Product Thinking Process → [BRIEF.md](./BRIEF.md)
- Framed the core problem, evidence, riskiest bet (timing + hands-free guidance), first-version user stories, walkthrough, and explicit non-goals using the **IDG product thinking process**.

### 2. Grill-Me Discovery Q&A → [Q.md](./Q.md)
- Used a structured **grill-me** interview (capped at 8 product questions, then 5 engineering questions) to resolve open ambiguities and log every question, option considered, and decision upfront and as we went along in [Q.md](./Q.md).
- Locked down v1 scope (solo home cook, PWA, ~10 curated recipes + 3-question AI suggestion, Gemini Live voice assistant, macro tracking, Google Cloud Run, smoke-test bar).

### 3. Product Requirements Document (Gemini 4 Neon) → [PRD.md](./PRD.md)
- Authored [PRD.md](./PRD.md) using **Gemini 4 Neon** in a *VP of Product* persona, turning `BRIEF.md` and `Q.md` into measurable metrics/guardrails, end-to-end user flows, testable functional requirements (FR-1 through FR-5), and a rollout/validation plan.
- Supplemented with [WORKFLOW.md](./WORKFLOW.md) (Mermaid diagrams of the weekly pre-shop notification loop and live voice-to-voice cooking session) and rippled updates back across `BRIEF.md`, `PRD.md`, and `IMPL.md` to keep every doc in sync.

### 4. Implementation Plan (Gemini 4 Neon) → [IMPL.md](./IMPL.md)
- Authored [IMPL.md](./IMPL.md) using **Gemini 4 Neon** in a *VP of Engineering* persona: monorepo layout (`shared/`, `client/`, `server/`), Zod schemas, Gemini Live WebSocket proxy architecture, Cloud Run deployment flags, and an initial sequential vertical-slice plan (Slice 0 through Slice 5).

### 5. Build Slice 0 (Neon Swarm) → Initial Codebase
- Executed **Slice 0 (Walking Skeleton)** with a **Neon Swarm** to stand up the runnable codebase: Vite + React + TanStack Router/Query PWA shell, Express server with `/api/health`, PWA manifest/icons, and Cloud Run container setup.

### 6. Rejig Implementation Plan for 2 Parallel Workstreams
- Refactored [IMPL.md](./IMPL.md) from a **single sequential stream of vertical slices** into **2 concurrent workstreams** starting from Slice 1 onward (leaving Slice 0 untouched), adding an **Exclusive File Ownership Matrix** so both tracks could move at full speed without merge conflicts.

### 7. Parallel Engineering Execution & Interval Merges
Two team members worked concurrently on separate branches and merged back to `main` at planned integration intervals:
- **Phase 1 (Parallel):**
  - **Stream A (`stream-a/planning`):** Slice 1A (Setup, 10 Starter Recipes & Weekly Plan with macros) → Slice 2A (Deduplicated Grocery Checklist & Pantry Check-Off).
  - **Stream B (`stream-b/voice`):** Slice 1B (Hands-free Gemini Live `gemini-3.8-live` voice cooking proxy, audio pipeline, Wake Lock, and non-blocking tools—isolated via a fixture recipe).
- **Merge Interval 1 (`main`):** Merged Stream A then Stream B, wiring `/plan` → `/cook/$recipeId`, real recipe lookup, missing-ingredient carry-over, and cook-log macro snapshots into a dogfoodable core loop.
- **Phase 2 (Parallel):**
  - **Stream A (`stream-a/ai-recipe`):** Slice 3A ("AI Suggested Recipe", max 3 questions via `gemini-4-hydrogen`).
  - **Stream B (`stream-b/nudges`):** Slice 3B (Pre-shop nudges via Web Push, Resend email, and `.ics` calendar fallback).
- **Merge Interval 2 (`main`):** Mounted both route modules, embedded `<NudgeSettingsCard />` in `/setup`, and deployed the complete v1.0 MVP to Cloud Run.

### 8. Parallel Launch Track (Go-to-Market)
Running alongside the engineering build:
- **Create landing page** — communicating the E-lunch Musk value proposition and demoing the workflow.
- **Record marketing video** — capturing the pre-shop nudge and hands-free voice cooking experience in action.

---

## Key Artifacts

| Artifact | Purpose |
| :--- | :--- |
| [BRIEF.md](./BRIEF.md) | Initial product brief (IDG product thinking process) |
| [Q.md](./Q.md) | Grill-me product & engineering Q&A log (all options & decisions) |
| [PRD.md](./PRD.md) | Product Requirements Document (metrics, flows, FRs, guardrails) |
| [WORKFLOW.md](./WORKFLOW.md) | Mermaid diagrams of pre-shop notification & voice cooking flows |
| [IMPL.md](./IMPL.md) | Vertical-slice implementation spec & 2-stream parallel plan |
| [PROCESS.md](./PROCESS.md) | End-to-end build & launch process documentation (this file) |
