import {
  STARTER_RECIPES,
  UserSettingsSchema,
  generateWeeklyPlan,
} from "@elunch/shared";
import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { NudgeSettingsCard } from "../nudges/NudgeSettingsCard";
import {
  getCookLog,
  getSettings,
  savePlan,
  saveSettings,
} from "../../store/localStore";

const SHOP_DAYS = [
  { value: 0, short: "Sun", label: "Sunday" },
  { value: 1, short: "Mon", label: "Monday" },
  { value: 2, short: "Tue", label: "Tuesday" },
  { value: 3, short: "Wed", label: "Wednesday" },
  { value: 4, short: "Thu", label: "Thursday" },
  { value: 5, short: "Fri", label: "Friday" },
  { value: 6, short: "Sat", label: "Saturday" },
] as const;

const MEAL_PRESETS = [2, 3, 5, 7] as const;

const COMMON_EXCLUSIONS = [
  "Vegetarian",
  "Dairy",
  "Gluten",
  "Seafood",
  "Shellfish",
  "Pork",
  "Nuts",
  "Soy",
  "Eggs",
] as const;

function detectTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function SetupPage() {
  const navigate = useNavigate();
  const existing = getSettings();

  const [shopDay, setShopDay] = useState<number>(existing?.shopDay ?? 6);
  const [shopTime, setShopTime] = useState<string>(existing?.shopTime ?? "10:00");
  const [mealsPerWeek, setMealsPerWeek] = useState<number>(
    existing?.mealsPerWeek ?? 3,
  );
  const [exclusions, setExclusions] = useState<string[]>(
    existing?.dietaryExclusions ?? [],
  );
  const [customInput, setCustomInput] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const timezone = existing?.timezone || detectTimezone();

  const toggleExclusion = (label: string) => {
    const normalized = label.toLowerCase();
    setExclusions((prev) => {
      const exists = prev.some((item) => item.toLowerCase() === normalized);
      if (exists) {
        return prev.filter((item) => item.toLowerCase() !== normalized);
      }
      return [...prev, label];
    });
  };

  const addCustomExclusion = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    const exists = exclusions.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase(),
    );
    if (!exists) {
      setExclusions((prev) => [...prev, trimmed]);
    }
    setCustomInput("");
  };

  const customExclusions = exclusions.filter(
    (item) =>
      !COMMON_EXCLUSIONS.some(
        (common) => common.toLowerCase() === item.toLowerCase(),
      ),
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const pendingCustom = customInput.trim();
    const finalExclusions =
      pendingCustom &&
      !exclusions.some(
        (item) => item.toLowerCase() === pendingCustom.toLowerCase(),
      )
        ? [...exclusions, pendingCustom]
        : exclusions;

    const candidate = {
      shopDay,
      shopTime: shopTime || "10:00",
      nudgeLeadHours: existing?.nudgeLeadHours ?? 16,
      mealsPerWeek,
      dietaryExclusions: finalExclusions,
      timezone,
      pushEnabled: existing?.pushEnabled ?? false,
    };

    const parsed = UserSettingsSchema.safeParse(candidate);
    if (!parsed.success) {
      setError("Please check your preferences and try again.");
      return;
    }

    const saved = saveSettings(parsed.data);
    const plan = generateWeeklyPlan(STARTER_RECIPES, saved, getCookLog());
    savePlan(plan);
    void navigate({ to: "/plan" });
  };

  return (
    <div className="space-y-5">
      <header className="space-y-1.5">
        <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
          {existing ? "Preferences" : "Zero-Login Setup • <2 min"}
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-slate-100">
          {existing ? "Update your weekly rhythm" : "Set up your solo lunches"}
        </h1>
        <p className="text-sm text-slate-400">
          Saved locally on your device. No account required.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Shop Day & Time */}
        <section className="card-surface rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Weekly grocery shop day
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              We&apos;ll align your weekly plan and pre-shop checklist around this day.
            </p>
            <div
              role="radiogroup"
              aria-label="Shop day"
              className="mt-3 grid grid-cols-7 gap-1.5"
            >
              {SHOP_DAYS.map((day) => {
                const selected = shopDay === day.value;
                return (
                  <button
                    key={day.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={day.label}
                    onClick={() => setShopDay(day.value)}
                    className={
                      selected
                        ? "rounded-xl border border-emerald-400 bg-emerald-500/20 py-2.5 text-xs font-semibold text-emerald-200 transition"
                        : "rounded-xl border border-slate-800 bg-slate-950/60 py-2.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-slate-100"
                    }
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-800/80 pt-3.5">
            <div>
              <label
                htmlFor="shop-time"
                className="block text-sm font-semibold text-slate-100"
              >
                Usual shop time
              </label>
              <span className="text-xs text-slate-400">
                Timezone: {timezone}
              </span>
            </div>
            <input
              id="shop-time"
              type="time"
              value={shopTime}
              onChange={(e) => setShopTime(e.target.value)}
              required
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-slate-100 outline-none transition focus:border-emerald-400"
            />
          </div>
        </section>

        {/* Meals Per Week */}
        <section className="card-surface rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Solo lunches per week
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Each dish is 1 serving, ≤25 min active prep.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease meals per week"
                onClick={() => setMealsPerWeek((n) => Math.max(1, n - 1))}
                disabled={mealsPerWeek <= 1}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-base font-semibold text-slate-100 transition hover:border-emerald-500/60 disabled:opacity-40"
              >
                −
              </button>
              <span className="w-7 text-center text-base font-bold text-emerald-300 tabular-nums">
                {mealsPerWeek}
              </span>
              <button
                type="button"
                aria-label="Increase meals per week"
                onClick={() => setMealsPerWeek((n) => Math.min(14, n + 1))}
                disabled={mealsPerWeek >= 14}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-950 text-base font-semibold text-slate-100 transition hover:border-emerald-500/60 disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Quick picks:</span>
            {MEAL_PRESETS.map((preset) => {
              const active = mealsPerWeek === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMealsPerWeek(preset)}
                  className={
                    active
                      ? "rounded-full border border-emerald-400 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200"
                      : "rounded-full border border-slate-800 bg-slate-950/60 px-3 py-1 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-slate-100"
                  }
                >
                  {preset} meals
                </button>
              );
            })}
          </div>
        </section>

        {/* Dietary Exclusions */}
        <section className="card-surface rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Dietary exclusions
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Tap anything to skip. Leave blank if you eat everything.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {COMMON_EXCLUSIONS.map((item) => {
              const selected = exclusions.some(
                (ex) => ex.toLowerCase() === item.toLowerCase(),
              );
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleExclusion(item)}
                  className={
                    selected
                      ? "rounded-full border border-emerald-400 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition"
                      : "rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-slate-100"
                  }
                >
                  {selected ? `✓ ${item}` : item}
                </button>
              );
            })}

            {customExclusions.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed="true"
                onClick={() => toggleExclusion(item)}
                className="rounded-full border border-emerald-400 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition"
                title="Tap to remove"
              >
                ✓ {item} ×
              </button>
            ))}
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomExclusion();
                }
              }}
              placeholder="Add custom exclusion (e.g. cilantro)"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 outline-none transition focus:border-emerald-400"
            />
            <button
              type="button"
              onClick={addCustomExclusion}
              className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-slate-100"
            >
              Add
            </button>
          </div>
        </section>

        {error ? (
          <p className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-3.5 py-2.5 text-xs font-medium text-rose-200">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="w-full rounded-2xl bg-emerald-500 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-400 active:scale-[0.99]"
        >
          {existing ? "Save & Regenerate Weekly Plan" : "Build My Weekly Plan"}
        </button>
      </form>
      <NudgeSettingsCard shopDay={shopDay} shopTime={shopTime} timezone={timezone} />
    </div>
  );
}
