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
  CookedMacroChart,
  MacroPills,
  RecipeImage,
} from "../../components/Macros";
import {
  getAllRecipes,
  getCookLog,
  getPlan,
  getSettings,
  savePlan,
} from "../../store/localStore";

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
          Build your weekly lunch plan
        </h1>
        <p className="mt-1.5 text-sm text-slate-300">
          Shop day, meals/week, and exclusions — saved locally.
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
  const plannedWeekMacros = plannedRecipes.reduce<Macros>(
    (acc, recipe) => ({
      carbsGrams: acc.carbsGrams + recipe.macros.carbsGrams,
      fatsGrams: acc.fatsGrams + recipe.macros.fatsGrams,
      proteinGrams: acc.proteinGrams + recipe.macros.proteinGrams,
    }),
    { carbsGrams: 0, fatsGrams: 0, proteinGrams: 0 },
  );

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
      setSwapFeedback("No other swap matches your filters.");
    } else {
      setSwapFeedback("Swapped in a new dish.");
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
    <div className="space-y-4">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Weekly Plan
          </h1>
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            {plannedRecipes.length}{" "}
            {plannedRecipes.length === 1 ? "meal" : "meals"}
          </span>
        </div>
        <button
          type="button"
          onClick={handleRegenerateWeek}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60 hover:text-white"
        >
          Regenerate Week
        </button>
      </header>

      {/* Cooked & Planned Macro Visual Chart */}
      <CookedMacroChart
        today={macroSummary.today}
        week={macroSummary.week}
        todayCount={macroSummary.todayCount}
        weekCount={macroSummary.weekCount}
        plannedWeekMacros={plannedWeekMacros}
      />

      {/* Highlighted New Dish Card */}
      {newDish ? (
        <section
          aria-label="New dish this week"
          className="overflow-hidden rounded-2xl border border-emerald-500/50 bg-gradient-to-b from-emerald-950/50 to-slate-900/90 shadow-sm"
        >
          <div className="relative">
            <RecipeImage
              recipe={newDish}
              className="h-44 w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />
            <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-slate-950/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
                {plan.newDishKept ? "Kept ✓" : "New Dish"}
              </span>
              <span className="rounded-full border border-slate-700/80 bg-slate-950/80 px-2.5 py-0.5 text-xs font-semibold text-slate-100 tabular-nums backdrop-blur-sm">
                {newDish.activeMinutes}m
              </span>
            </div>
          </div>

          <div className="p-3.5">
            <h2 className="text-lg font-bold tracking-tight text-white">
              {newDish.title}
            </h2>

            <div className="mt-2">
              <MacroPills macros={newDish.macros} />
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleKeepNewDish}
                disabled={plan.newDishKept}
                className={
                  plan.newDishKept
                    ? "rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-3 py-2 text-xs font-semibold text-emerald-200"
                    : "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
                }
              >
                {plan.newDishKept ? "Kept ✓" : "Keep"}
              </button>
              <button
                type="button"
                onClick={handleSwapNewDish}
                className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
              >
                Opt Out &amp; Swap
              </button>
            </div>

            {swapFeedback ? (
              <p className="mt-2 text-xs text-emerald-200/90">{swapFeedback}</p>
            ) : null}

            <Link
              to="/cook/$recipeId"
              params={{ recipeId: newDish.id }}
              className="mt-2.5 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Cook
            </Link>
          </div>
        </section>
      ) : null}

      {/* Remaining Weekly Meals */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">
            {newDish ? "More This Week" : "This Week"}
          </h2>
          <Link
            to="/setup"
            className="text-xs font-medium text-emerald-300 hover:text-emerald-200"
          >
            Preferences
          </Link>
        </div>

        {plannedRecipes.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-center">
            <p className="text-sm text-slate-300">
              No recipes matched your exclusions.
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
                className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3 transition hover:border-slate-700"
              >
                <RecipeImage
                  recipe={recipe}
                  className="h-20 w-20 shrink-0 rounded-xl object-cover"
                />

                <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-white">
                      {recipe.title}
                    </h3>
                    <span className="shrink-0 rounded-full border border-slate-700 bg-slate-950/70 px-2 py-0.5 text-[11px] font-medium text-slate-300 tabular-nums">
                      {recipe.activeMinutes}m
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-2">
                    <MacroPills macros={recipe.macros} compact />
                    <Link
                      to="/cook/$recipeId"
                      params={{ recipeId: recipe.id }}
                      className="shrink-0 inline-flex items-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                    >
                      Cook →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
