# E-lunch Musk — UI Cohesion & 3D Design Ideas (`UI-IDEAS.md`)

This document captures concrete product-design ideas to make **E-lunch Musk** feel like **one unmistakable, handcrafted kitchen companion**—uniting the warm editorial UI, the tactile pen-and-paper Shopping List notepad, interactive 3D kitchen/dish views, and the hands-free Gemini Live voice sous-chef.

---

## 1. The Signature Metaphor: "Your Pocket Kitchen Counter"

Right now, the strongest personality moment in the app is the **skeuomorphic pen-and-paper Shopping List notepad** on `/groceries`. The rest of the app should feel like it lives on the **same warm kitchen counter** rather than in a separate SaaS dashboard:

| Screen | Kitchen Counter Metaphor | Tactile Anchor |
| :--- | :--- | :--- |
| **Home (`/`)** | Today's recipe card resting on a linen counter | Hero dish photo + quick 3D-glimpse or 1-tap "Start Cooking" |
| **Plan (`/plan`)** | Flipping through a stack of curated recipe index cards | Swipeable dish deck + **Explodable 3D Dish** layer view + ceramic macro dial |
| **Groceries (`/groceries`)** | Opening your fridge & pantry, then jotting missing items on a pad | **List ↔ 3D Mode** (open Fridge + Pantry) directly feeding the spiral Shopping List notepad below |
| **Cook (`/cook/$recipeId`)** | A calm sous-chef standing beside your cutting board | Ambient **3D Voice Presence** + oversized timer ring + zero-scroll hands-free cues |
| **Setup (`/setup`)** | Setting your weekly kitchen rhythm | Clean paper-ticket schedule card + `.ics` / Push / Email nudge switches |

---

## 2. Where 3D Adds Real Utility (Not Just Eye Candy)

### A. Groceries — 3D Open Fridge & Pantry (`List Mode | 3D Mode`)
- **Why it works:** People naturally check their kitchen *spatially* ("open the fridge door, scan the crisper and top shelf, then check the pantry").
- **Visual language:** Warm stylized low-poly / clay-shaded 3D (like a miniature diorama—matching the warm linen & ceramic palette rather than cold dark cyberpunk).
- **State clarity:**
  - **Have:** Solid, warm, full-color 3D item sitting cleanly on its shelf.
  - **Don't have / Buy:** Desaturated gray + translucent ghost silhouette (`opacity ~0.35`) with a subtle dashed outline or soft amber glow—so your eyes immediately read *"missing from my fridge"* and see it appear on the spiral notepad below.
- **Micro-interaction:** Hovering lifts the item 4–6px with a gentle spring and shows a clean floating pill label (`Scallions · 2 stalks`); clicking triggers a soft "pop/ghost" animation and updates the notepad item count with a subtle bounce.
- **Mobile ergonomics:** Allow 1-finger gentle orbit/tilt (clamped angles so the user never gets lost behind the fridge wall!) plus quick camera preset pills: **Fridge** | **Pantry** | **Both**.

### B. Plan & Pre-Cook — Explodable 3D Dish Layers
- **Why it works:** Before committing to a new dish—or 30 seconds before turning on the stove—seeing a dish **explode into its layers** answers *"What actually goes into this, and how simple is it?"* in 2 seconds without reading a wall of text.
- **Interaction:**
  - A tactile **"Explode Layers"** toggle (or horizontal scrub slider from `0% Assembled` → `100% Exploded`) right on the dish card.
  - Layers separate vertically along the `Y` axis with gentle floating motion:
    1. **Garnish & Finish** (scallion greens, sesame seeds, chili flakes, lemon)
    2. **Sauce / Aromatics** (soy-ginger glaze, garlic-butter)
    3. **Greens & Veg** (wilted baby spinach, blistered cherry tomatoes)
    4. **Protein** (seared salmon, crispy tofu cubes, sliced chicken, soft-scrambled eggs)
    5. **Base** (jasmine rice, wheat/rice noodles, spaghetti)
- **Macro tie-in:** Each exploded layer can subtly tint or badge its dominant macro (`C` sky, `F` amber, `P` basil-green), connecting the visual dish directly to the user's macro goals!

### C. Additional High-Impact 3D Opportunities
1. **Cook Mode — 3D Living Voice Orb / Steam Ring:**
   - During a **Gemini Live (`gemini-3.8-live`)** voice session, replace a static "Listening..." badge with a calm, organic 3D ceramic/glass orb that breathes gently when listening, ripples softly in response to Gemini's 24kHz audio amplitude while speaking, and pulses warm amber when a cooking timer is nearing 0.
   - Readable from 2 meters away across a kitchen counter—zero tiny text needed!
2. **Cook Mode — Interactive 3D Step Assembly Progress:**
   - As Gemini Live calls `update_step(stepNumber)`, the 3D dish on screen could progressively **assemble** layer by layer (Base drops in on Step 2 → Protein on Step 3 → Greens & Garnish on Step 5) until the plated bowl is complete!
3. **Plan Page — 3D Bento Macro Breakdown (Optional Toggle):**
   - Alongside the clean 2D donut chart, a miniature 3D three-compartment bento tray whose compartments (`Carbs`, `Fats`, `Protein`) visually fill up as you cook meals through the week.

---

## 3. Making the Whole App Gel Together

### 1. Unify the Visual Bridge Between Dark/Light UI and the Spiral Notepad
- Currently, the spiral notepad (`#fffdf2`) is bright cream paper even when the app is in Dark Mode, which creates a sharp jump.
- **Idea:** Add a subtle **warm desk-mat / shadow framing** around the notepad in Dark Mode (like a paper pad sitting on a dark slate kitchen counter under a warm overhead kitchen lamp), so the contrast feels intentional and atmospheric rather than accidental.

### 2. Shared Motion & Tactile Feedback
- **Consistent spring physics:** Use the same snappy spring curve (`cubic-bezier(0.22, 1, 0.36, 1)`) for carousel swipes, Have/Buy switches, 3D layer explosion, and notepad item strikethroughs.
- **Subtle kitchen soundscapes (opt-in):** Tiny, crisp Web Audio sounds—a soft pencil scratch when checking off a grocery item, a gentle ceramic chime when a cook timer finishes, and a soft chime when Gemini Live connects.

### 3. Stronger Continuity Across the 4 Tabs
- **Plan → Groceries handoff:** When the user swaps the New Dish or adds an AI Suggested Recipe on `/plan`, show a subtle floating pill at the bottom: *"Grocery list updated (+2 items) → View"* so the cause-and-effect between planning and shopping feels effortless.
- **Groceries → Cook handoff:** Once all items for a planned dish are marked **Have** (in either List Mode or 3D Mode), show a **"Ready to Cook"** badge on that dish in `/plan` so the user knows immediately which meals have 100% of their ingredients in the fridge right now!
- **Cook → Plan handoff:** When `complete_cooking()` fires, animate the dish's macros (`C/F/P`) smoothly into the weekly macro total and show a celebratory "New Dish Unlocked" stamp if it was the user's first time cooking it.

### 4. Performance & Accessibility Guardrails for 3D
- **Zero tax on first load:** Dynamically import Three.js (`React.lazy`) only when the user opens **3D Mode** or **Explodable 3D Layers**.
- **Battery & kitchen heat:** Pause the 3D render loop (`frameloop="demand"`) whenever no animation/orbit is active—especially important on mobile phones during a 25-minute cooking session!
- **Reduced motion & WebGL fallback:** Automatically default to List Mode / 2D recipe photography if `prefers-reduced-motion: reduce` is active or WebGL fails to initialize.
