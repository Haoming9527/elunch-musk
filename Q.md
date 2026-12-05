# E-lunch Musk — PRD Discovery Questions (`Q.md`)

**Goal:** Reach ≥80% confidence to write a complete PRD in **at most 8 questions**, starting from [BRIEF.md](./BRIEF.md).

**Status:** Batch 1 of 2 (4 of max 8 questions asked)  
**Estimated PRD Readiness:** ~35% (baseline from `BRIEF.md`)

---

## Batch 1 — Core Product Scope, Channel & Loop (Q1–Q4)

### Q1. Target user & meal scope for v1
**Why it matters:** `BRIEF.md` lists "office group vs. solo home prep" under Open Questions, even though "Not building" excludes office group lunch. Confirming the exact user and meal scope locks down the PRD boundary.

**Options considered:**
1. **(Recommended)** Solo home cook — lunches & dinners (confirming office group lunch is out of scope)
2. Solo home cook — dinners only (keep v1 even narrower)
3. Small household (1–2 people) — lunches & dinners at home
4. Hybrid — solo home prep plus a lightweight office-lunch picker

**Answer:** _Pending_

---

### Q2. Platform & hands-free voice UX
**Why it matters:** "Your phone pings about buying X, Y, Z" + "finish a dish without unlocking my phone" + "not a screen-led step-by-step view" is the single biggest technical and UX architecture decision for the PRD.

**Options considered:**
1. **(Recommended)** Mobile web app (PWA) — push/calendar/chat nudge for groceries + tap "Start cooking" once before hands get oily to keep screen awake with voice commands
2. Messaging bot (WhatsApp/Telegram) for weekly grocery list + mobile web voice companion for hands-free cooking
3. Native mobile app (iOS/Android) with native push notifications and Siri/Assistant or lock-screen voice control
4. Smart speaker skill (Alexa / Google Home) for cooking + phone notifications for groceries

**Answer:** _Pending_

---

### Q3. Recipe sourcing & "new dish" opt-out flow
**Why it matters:** Determines the data model, AI/content pipeline, and whether the "new dish" offer happens *before* shopping (so ingredients are on hand) or *at* cook time.

**Options considered:**
1. **(Recommended)** AI-generated recipes tailored to preferences/time — new dish proposed during weekly planning (with opt-out/swap) so ingredients are bought ahead
2. Curated starter library (e.g. 20–30 fast, tested recipes) — new dish proposed during weekly planning with opt-out
3. User's own favorite dishes + AI suggests 1–2 new dishes per week during planning
4. AI-generated on the fly at cook time based on whatever is in the fridge

**Answer:** _Pending_

---

### Q4. Weekly planning cadence & pantry handling
**Why it matters:** Defines how the advance nudge is triggered and how the app prevents buying duplicate ingredients without creating tedious inventory chores.

**Options considered:**
1. **(Recommended)** User sets a weekly shop day/time + number of meals → app pings beforehand with a checklist where you tap off items you already own
2. User triggers "Plan my week" on demand (with a gentle weekly reminder) + check-off pantry items
3. Rolling day-before nudges for the next 1–2 meals (for frequent small grocery runs)
4. Maintain a lightweight fridge/pantry inventory that the app tracks as you cook

**Answer:** _Pending_

---

## Planned Batch 2 Areas (Q5–Q8, to be finalized after Batch 1)
- **Q5:** Success metric target & "Must not get worse" guardrails (currently blank in `BRIEF.md`)
- **Q6:** Hands-free cooking session commands, timers & missing-ingredient fallback
- **Q7:** Onboarding & preference/constraint capture (diet, max prep time, equipment, anti-repeat rules)
- **Q8:** v1 build context, validation plan & technical/timeline constraints
