# E-lunch Musk: Product brief

**In one line:** Helping one person decide what to eat and cook it without spending an hour of their day on it.

## Problem
This is for people at home or the office who want to eat lunch, and it hurts when a group has to decide where to go. It keeps happening because you haven't planned ahead and default to the places you know by heart. It shows up at lunch and dinner, almost every day, and without a change meal prep stays a chore.

## Evidence
- Your own experience of lunch at work and dinner at home, almost every day.
- About 1 hour of time and mental effort a day.
- Three failures you described: an empty fridge, oily fingers on the phone, and the same meal five days running.
- Not checked yet: whether anyone else has this problem; the test has not been run.

## Success
- **Metric:** time and mental effort spent on meal prep each day
- **Today:** about 1 hour per day
- **Target:** ≤30 min/day total (≤5 min/day amortized weekly planning + ≤25 min active cooking)
- **Must not get worse:** food waste and weekly grocery spend

## Riskiest bet
That the real blocker is timing: by the time you think about it, it is too late, so an advance nudge to buy the right groceries and hands-free steps while cooking will save time and effort.
- **Test:** Tell someone face to face, ahead of time, to buy X, Y, Z in this week's groceries, then talk them through the steps.
- **Pass mark:** 2 of 3 people say it was helpful and saved them time and mental effort.
- **Result:** not run yet

## First version
1. As someone prepping at home, I am told what to buy before the weekly shop. Done when the list reaches me before I shop.
2. As someone prepping, I ask out loud for the next step. Done when I finish a dish without unlocking my phone.
3. As someone prepping, I am offered a new dish and can opt out. Done when I cook one meal I hadn't cooked before.
4. As someone prepping, I see and track the macros (carbs, fats, protein) for every meal. Done when every planned and cooked meal records its carbs, fats, and protein.

## Walkthrough
1. Earlier in the week, your phone pings about buying X, Y, Z.
2. At prep time the ingredients are in the fridge.
3. You ask out loud for the next step, hands free.
4. It offers a new dish and you choose whether to try it.
5. Each planned and cooked meal automatically tracks its macros (carbs, fats, and protein).
If it goes wrong: ingredients are missing, so you see what you still need to buy, or you unlock the phone with oily fingers.

## Not building
- Batch cooking several meals ahead, which you called a bonus.
- The office group lunch decision, a different product from the home walkthrough.
- A screen-led step-by-step view.

## Open questions
- Whether anyone else has this problem; all evidence so far is your own (the 3-person test has not been run yet).
- *(Resolved in [Q.md](./Q.md) & [PRD.md](./PRD.md): v1 is strictly for a solo home cook prepping lunches & dinners; Target and Guardrails are set above.)*

## Post-MVP Polish (Slice 4)
- **Interactive 3D Kitchen (`List Mode | 3D Mode`)** on `/groceries` — spatially scan an open 3D Fridge & Pantry and tap items to toggle **Have** (solid) vs **Buy** (translucent ghost), feeding directly into the spiral Shopping List notepad.
- **Explodable 3D Dishes** on `/plan` and `/cook/$recipeId` — inspect any starter or AI-generated dish's layers (`Base → Protein → Greens → Sauce/Garnish`) with a 1-tap toggle and `0–100%` scrub slider.
