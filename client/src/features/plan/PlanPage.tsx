import {
  generateWeeklyPlan,
  summarizeCookLogMacros,
  swapNewDish,
  type Macros,
  type Recipe,
  type WeeklyPlan,
} from "@elunch/shared";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  getAllRecipes,
  getCookLog,
  getPlan,
  getSettings,
  savePlan,
} from "../../store/localStore";

function MacroPills({ macros }: { macros: Macros }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium tabular-nums">
      <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-sky-200">
        C {Math.round(macros.carbsGrams)}g
      </span>
      <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-200">
        F {Math.round(macros.fatsGrams)}g
      </span>
      <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-200">
        P {Math.round(macros.proteinGrams)}g
      </span>
    </div>
  );
}

function MacroSummaryCard({
  label,
  count,
  macros,
}: {
  label: string;
  count: number;
  macros: Macros;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </span>
        <span className="text-xs font-medium text-slate-400 tabular-nums">
          {count} {count === 1 ? "meal" : "meals"}
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-1 text-xs font-semibold tabular-nums">
        <span className="text-sky-300">C {Math.round(macros.carbsGrams)}g</span>
        <span className="text-amber-300">F {Math.round(macros.fatsGrams)}g</span>
        <span className="text-emerald-300">
          P {Math.round(macros.proteinGrams)}g
        </span>
      </div>
    </div>
  );
}

export function PlanPage() {
  const settings = getSettings();
  const cookLog = getCookLog();

  const [plan, setPlan] = useState<WeeklyPlan | null>(() => {
    if (!settings) return null;
    const existingPlan = getPlan();
    if (existingPlan) return existingPlan;
    const generated = generateWeeklyPlan(getAllRecipes(null), settings, cookLog);
    return savePlan(generated);
  });

  const [swapFeedback, setSwapFeedback] = useState<string | null>(null);

  if (!settings || !plan) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center shadow-sm">
        <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          Zero-Login Setup
        </span>
        <h1 className="mt-3 text-xl font-bold tracking-tight text-white">
          Let&apos;s build your weekly lunch plan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          Pick your shop day, meals per week, and any dietary exclusions in under
          two minutes. Everything stays saved right in your browser.
        </p>
        <Link
          to="/setup"
          className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
        >
          Get Started (&lt;2 min)
        </Link>
      </section>
    );
  }

  const allRecipes = getAllRecipes(plan);
  const recipeById = new Map<string, Recipe>(
    allRecipes.map((recipe) => [recipe.id, recipe]),
  );

  const plannedRecipes = plan.recipeIds
    .map((id) => recipeById.get(id))
    .filter((recipe): recipe is Recipe => Boolean(recipe));

  const newDish = plan.newDishId ? recipeById.get(plan.newDishId) ?? null : null;
  const remainingRecipes = plannedRecipes.filter(
    (recipe) => recipe.id !== newDish?.id,
  );

  const macroSummary = summarizeCookLogMacros(cookLog);

  const handleKeepNewDish = () => {
    const updated = savePlan({ ...plan, newDishKept: true });
    setPlan(updated);
    setSwapFeedback(null);
  };

  const handleSwapNewDish = () => {
    const nextPlan = swapNewDish(plan, allRecipes, settings, cookLog);
    const saved = savePlan(nextPlan);
    setPlan(saved);
    if (saved.newDishId === plan.newDishId) {
      setSwapFeedback(
        "No other new-dish swap candidates match your current dietary filters.",
      );
    } else {
      setSwapFeedback("Swapped in a fresh dish for this week.");
    }
  };

  const handleRegenerateWeek = () => {
    const fresh = generateWeeklyPlan(allRecipes, settings, cookLog);
    const saved = savePlan({
      ...fresh,
      customRecipes: plan.customRecipes,
    });
    setPlan(saved);
    setSwapFeedback(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Weekly Plan
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            {plannedRecipes.length}{" "}
            {plannedRecipes.length === 1 ? "solo lunch" : "solo lunches"} •
            ≤25 min each
          </p>
        </div>
        <button
          type="button"
          onClick={handleRegenerateWeek}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60 hover:text-white"
        >
          Regenerate Week
        </button>
      </header>

      {/* Cooked Macro Summary Bar */}
      <section
        aria-label="Cooked macro summary"
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3.5"
      >
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
            Cooked Macros
          </h2>
          <span className="text-[11px] text-slate-400">
            Carbs / Fats / Protein
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <MacroSummaryCard
            label="Today"
            count={macroSummary.todayCount}
            macros={macroSummary.today}
          />
          <MacroSummaryCard
            label="This Week"
            count={macroSummary.weekCount}
            macros={macroSummary.week}
          />
        </div>
      </section>

      {/* Highlighted New Dish Card */}
      {newDish ? (
        <section
          aria-label="New dish this week"
          className="rounded-2xl border border-emerald-500/50 bg-gradient-to-b from-emerald-950/50 to-slate-900/90 p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              {plan.newDishKept ? "New Dish — Kept ✓" : "New Dish This Week"}
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-950/70 px-2.5 py-0.5 text-xs font-medium text-slate-200 tabular-nums">
              {newDish.activeMinutes} min
            </span>
          </div>

          <h2 className="mt-3 text-lg font-bold tracking-tight text-white">
            {newDish.title}
          </h2>

          <div className="mt-2.5">
            <MacroPills macros={newDish.macros} />
          </div>

          {newDish.tags.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {newDish.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-800/90 px-2 py-0.5 text-[11px] font-medium text-slate-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleKeepNewDish}
              disabled={plan.newDishKept}
              className={
                plan.newDishKept
                  ? "rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-3 py-2.5 text-xs font-semibold text-emerald-200"
                  : "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
              }
            >
              {plan.newDishKept ? "Kept ✓" : "Keep"}
            </button>
            <button
              type="button"
              onClick={handleSwapNewDish}
              className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              Opt Out &amp; Swap
            </button>
          </div>

          {swapFeedback ? (
            <p className="mt-2.5 text-xs text-emerald-200/90">{swapFeedback}</p>
          ) : null}

          <Link
            to="/cook/$recipeId"
            params={{ recipeId: newDish.id }}
            className="mt-3 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Start Cooking
          </Link>
        </section>
      ) : null}

      {/* Remaining Weekly Meals */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">
            {newDish ? "More Meals This Week" : "This Week's Meals"}
          </h2>
          <Link
            to="/setup"
            className="text-xs font-medium text-emerald-300 hover:text-emerald-200"
          >
            Edit Preferences
          </Link>
        </div>

        {plannedRecipes.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-center">
            <p className="text-sm text-slate-300">
              No starter recipes matched your current dietary exclusions.
            </p>
            <Link
              to="/setup"
              className="mt-3 inline-flex items-center rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Adjust Exclusions
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {remainingRecipes.map((recipe) => (
              <article
                key={recipe.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 transition hover:border-slate-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold leading-snug text-white">
                    {recipe.title}
                  </h3>
                  <span className="shrink-0 rounded-full border border-slate-700 bg-slate-950/70 px-2 py-0.5 text-xs font-medium text-slate-300 tabular-nums">
                    {recipe.activeMinutes}m
                  </span>
                </div>

                <div className="mt-2.5">
                  <MacroPills macros={recipe.macros} />
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <span className="text-xs text-slate-400">
                    {recipe.ingredients.length} ingredients • 1 serving
                  </span>
                  <Link
                    to="/cook/$recipeId"
                    params={{ recipeId: recipe.id }}
                    className="inline-flex items-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                  >
                    Cook →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
