# E-lunch Musk — User Workflows (`WORKFLOW.md`)

This document illustrates the two core user workflows of **E-lunch Musk** based on [BRIEF.md](./BRIEF.md), [PRD.md](./PRD.md), and [IMPL.md](./IMPL.md):
1. **Weekly Pre-Shop Notification & Grocery Purchase**
2. **Hands-Free Meal Prep & Live Voice-to-Voice Cooking (`gemini-3.8-live`)**

---

## 1. End-to-End Weekly Loop

```mermaid
flowchart LR
    A["2-Min Setup (No Login)\nShop day, meal count, nudge channel"] --> B["Weekly Pre-Shop Nudge\nWeb Push / Email / .ics"]
    B --> C["Review Weekly Plan & Macros\nOpt out of New Dish or try AI 3-Q Recipe"]
    C --> D["Tap Off Owned Pantry Items\nBuy Remaining Groceries"]
    D --> E["At Mealtime: Tap 'Start Cooking'\nHands-Free Gemini Live Voice Prep"]
    E --> F["Meal Marked Cooked\nMacros Logged (C/F/P) & Repeat Avoided"]
    F --> B
```

---

## 2. Workflow 1 — Weekly Pre-Shop Notification & Grocery Purchase

Triggered ahead of the user's configured weekly shop day/time so ingredients are in the fridge *before* mealtime.

```mermaid
flowchart TD
    S["Cloud Scheduler (Hourly Check)"] --> D{"User's Pre-Shop\nLead Time Reached?"}
    D -- "No" --> S
    D -- "Yes" --> N["Send Advance Nudge\nWeb Push + Resend Email\n(or local .ics Calendar Alert)"]

    N --> U["User Taps Notification\nOpens PWA /plan"]
    U --> P["View Draft Weekly Plan\nCurated Starter Recipes + Per-Meal Macros (C/F/P)\n+ 1 Highlighted 'New Dish'"]

    P --> Q1{"Keep Proposed\nNew Dish?"}
    Q1 -- "Opt Out & Swap" --> SW["Swap to Another Uncooked Recipe"]
    Q1 -- "Keep" --> Q2{"Want an 'AI\nSuggested Recipe'?"}
    SW --> Q2

    Q2 -- "Yes" --> AI["AI 3-Question Micro-Flow\n(gemini-4-hydrogen, max 3 questions)"]
    AI --> AIR["Add Generated Recipe (<=25 min + Macros)\nto Weekly Plan"]
    AIR --> G
    Q2 -- "No" --> G["Open Deduplicated Grocery List (/groceries)\nGrouped by Produce / Protein / Dairy / Pantry\n+ Carried-Over Missing Items"]

    G --> T["User Taps Off 'Already Have' Items\n(Pantry Check-Off)"]
    T --> SHOP["Shop in Store & Tap 'In Cart'\nBuy Only What Is Needed"]
    SHOP --> FRIDGE["Groceries Stocked in Fridge\nReady for Hands-Free Prep"]
```

---

## 3. Workflow 2 — Hands-Free Meal Prep & Live Voice-to-Voice Conversation

Once the user taps **"Start Cooking"** with clean hands, the phone stays awake and the entire dish is completed via real-time bidirectional voice using **Google Gemini Live (`gemini-3.8-live`)**.

```mermaid
sequenceDiagram
    actor User as Solo Home Cook
    participant PWA as Mobile PWA (Wake Lock + AudioWorklet)
    participant Server as Express WS Proxy (Cloud Run)
    participant Gemini as Gemini Live (gemini-3.8-live)

    Note over User,PWA: Clean hands before prep starts
    User->>PWA: Select planned dish & tap "Start Cooking"
    PWA->>PWA: Acquire Screen Wake Lock & Mic (16kHz PCM)
    PWA->>Server: Open WebSocket (/api/live-ws) + send Recipe JSON & Macros
    Server->>Gemini: ai.live.connect(model: "gemini-3.8-live", recipe + non-blocking tools)
    Gemini-->>Server: Spoken Step 1 (24kHz PCM audio)
    Server-->>PWA: Stream 24kHz PCM audio
    PWA-->>User: Speaks Step 1 aloud (no screen scrolling)

    loop Hands-Free Voice-to-Voice Cooking
        User->>PWA: Speaks naturally ("Next step" / "How much garlic?" / "How much protein?")
        PWA->>Server: Stream 16kHz PCM mic audio
        Server->>Gemini: sendRealtimeInput(audio)

        alt User interrupts mid-sentence (Barge-In)
            Gemini-->>Server: serverContent.interrupted = true
            Server-->>PWA: { type: "interrupted" }
            PWA->>PWA: Flush playback queue immediately
        end

        alt Async Non-Blocking Tool Call (Timer / Step / Missing Item)
            Gemini-->>Server: toolCall (set_timer / update_step / flag_missing_ingredient)
            Server-->>PWA: { type: "tool_call", name, args }
            Server->>Gemini: toolResponse (non-blocking)
            PWA->>PWA: Update Step badge / Start audible timer / Add missing item to next shop
        end

        Gemini-->>Server: Concise spoken guidance or substitution (24kHz PCM)
        Server-->>PWA: Stream 24kHz PCM audio
        PWA-->>User: Plays voice response (phone stays unlocked & untouched)
    end

    Note over User,PWA: If kitchen is too noisy: tap oversized Push-to-Talk or Next fallback

    User->>PWA: Dish complete ("We're done" -> complete_cooking tool, or tap "End & Mark Cooked")
    PWA->>Server: Close WebSocket
    PWA->>PWA: Release Wake Lock & log Cooked Dish + Macros (Carbs / Fats / Protein)
    PWA-->>User: Show updated daily/weekly macro totals & optional "Saved time?" pulse
```
