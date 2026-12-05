import {
  generateWeeklyPlan,
  getSwapCandidates,
  replaceMealInPlan,
  summarizeCookLogMacros,
  type Macros,
  type Recipe,
  type WeeklyPlan,
} from "@elunch/shared";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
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

function NewDishCarouselCard({
  candidates,
  currentDish,
  isKept,
  onPick,
  onKeep,
}: {
  candidates: Recipe[];
  currentDish: Recipe;
  isKept: boolean;
  onPick: (recipeId: string) => void;
  onKeep: () => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: "auto" });
    }
  }, [currentDish.id]);

  const activeRecipe = candidates[activeIndex] ?? currentDish;
  const isViewingCurrent = activeRecipe.id === currentDish.id;
  const canBrowse = candidates.length > 1;

  const scrollToIndex = (index: number) => {
    const clamped =
      ((index % candidates.length) + candidates.length) % candidates.length;
    setActiveIndex(clamped);
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
    }
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeIndex && idx >= 0 && idx < candidates.length) {
      setActiveIndex(idx);
    }
  };

  return (
    <section
      aria-label="New dish carousel"
      className="overflow-hidden rounded-2xl border border-emerald-500/50 bg-gradient-to-b from-emerald-950/50 to-slate-900/90 shadow-sm"
    >
      {/* Swipeable Image Carousel */}
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {candidates.map((recipe) => (
            <div key={recipe.id} className="relative w-full shrink-0 snap-center">
              <RecipeImage
                recipe={recipe}
                className="h-48 w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />
            </div>
          ))}
        </div>

        {/* Top badges */}
        <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-slate-950/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
            {isViewingCurrent
              ? isKept
                ? "New Dish • Kept ✓"
                : "New Dish"
              : "Preview Option"}
          </span>
          <span className="rounded-full border border-slate-700/80 bg-slate-950/80 px-2.5 py-0.5 text-xs font-semibold text-slate-100 tabular-nums backdrop-blur-sm">
            {activeRecipe.activeMinutes}m
          </span>
        </div>

        {/* Left / Right carousel arrows */}
        {canBrowse ? (
          <>
            <button
              type="button"
              aria-label="Previous dish option"
              onClick={() => scrollToIndex(activeIndex - 1)}
              className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/75 text-base font-bold text-white backdrop-blur-sm transition hover:border-emerald-400 hover:bg-slate-900"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next dish option"
              onClick={() => scrollToIndex(activeIndex + 1)}
              className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/75 text-base font-bold text-white backdrop-blur-sm transition hover:border-emerald-400 hover:bg-slate-900"
            >
              ›
            </button>
          </>
        ) : null}

        {/* Dot indicators */}
        {canBrowse ? (
          <div className="absolute bottom-2.5 left-0 right-0 flex items-center justify-center gap-1.5">
            {candidates.map((recipe, idx) => (
              <button
                key={recipe.id}
                type="button"
                aria-label={`View option ${idx + 1}: ${recipe.title}`}
                onClick={() => scrollToIndex(idx)}
                className={
                  idx === activeIndex
                    ? "h-1.5 w-5 rounded-full bg-emerald-400 transition-all"
                    : "h-1.5 w-1.5 rounded-full bg-slate-400/60 transition-all hover:bg-slate-200"
                }
              />
            ))}
          </div>
        ) : null}
      </div>

      {/* Active Slide Info & Actions */}
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-white">
            {activeRecipe.title}
          </h2>
          {canBrowse ? (
            <span className="shrink-0 text-[11px] font-medium text-slate-400 tabular-nums">
              {activeIndex + 1}/{candidates.length}
            </span>
          ) : null}
        </div>

        <div className="mt-2">
          <MacroPills macros={activeRecipe.macros} />
        </div>

        {isViewingCurrent ? (
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onKeep}
              disabled={isKept}
              className={
                isKept
                  ? "rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-3 py-2.5 text-xs font-semibold text-emerald-200"
                  : "rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
              }
            >
              {isKept ? "Kept ✓" : "Keep"}
            </button>
            <Link
              to="/cook/$recipeId"
              params={{ recipeId: currentDish.id }}
              className="flex items-center justify-center rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Cook →
            </Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onPick(activeRecipe.id)}
            className="mt-3.5 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Pick This Dish
          </button>
        )}
      </div>
    </section>
  );
}

function MealSwapCarousel({
  alternatives,
  onSelect,
  onClose,
}: {
  alternatives: Recipe[];
  onSelect: (recipeId: string) => void;
  onClose: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const nudge = (dir: -1 | 1) => {
    scrollRef.current?.scrollBy({ left: dir * 210, behavior: "smooth" });
  };

  return (
    <div className="mt-3 border-t border-slate-800/80 pt-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
          Swipe to swap ({alternatives.length})
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Scroll swap options left"
            onClick={() => nudge(-1)}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-700 bg-slate-950 text-xs font-bold text-slate-200 hover:border-emerald-400"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Scroll swap options right"
            onClick={() => nudge(1)}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-700 bg-slate-950 text-xs font-bold text-slate-200 hover:border-emerald-400"
          >
            ›
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-1 text-[11px] font-medium text-slate-400 hover:text-white"
          >
            Done
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {alternatives.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            className="group w-44 shrink-0 snap-start overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/80 text-left transition hover:border-emerald-400/70"
          >
            <div className="relative">
              <RecipeImage
                recipe={option}
                className="h-24 w-full object-cover transition group-hover:scale-105"
              />
              <span className="absolute right-1.5 top-1.5 rounded-full bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-100 tabular-nums backdrop-blur-sm">
                {option.activeMinutes}m
              </span>
            </div>
            <div className="p-2">
              <p className="line-clamp-2 text-xs font-semibold leading-tight text-white">
                {option.title}
              </p>
              <div className="mt-1.5">
                <MacroPills macros={option.macros} compact />
              </div>
            </div>
          </button>
        ))}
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

  const [swappingRecipeId, setSwappingRecipeId] = useState<string | null>(null);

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
          Shop day, dishes/week, and exclusions — saved locally.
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

  const newDishCandidates = newDish
    ? getSwapCandidates(plan, allRecipes, settings, newDish.id)
    : [];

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
  };

  const handleReplaceDish = (targetId: string, replacementId: string) => {
    const nextPlan = replaceMealInPlan(plan, targetId, replacementId);
    const saved = savePlan(nextPlan);
    setPlan(saved);
    setSwappingRecipeId(null);
  };

  const handleRegenerateWeek = () => {
    const fresh = generateWeeklyPlan(allRecipes, settings, cookLog);
    const saved = savePlan({
      ...fresh,
      customRecipes: plan.customRecipes,
    });
    setPlan(saved);
    setSwappingRecipeId(null);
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
            {plannedRecipes.length === 1 ? "dish" : "dishes"}
          </span>
        </div>
        <button
          type="button"
          onClick={handleRegenerateWeek}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60 hover:text-white"
        >
          Shuffle Week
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

      {/* Highlighted New Dish Carousel Card */}
      {newDish ? (
        <NewDishCarouselCard
          candidates={newDishCandidates}
          currentDish={newDish}
          isKept={plan.newDishKept}
          onPick={(replacementId) => handleReplaceDish(newDish.id, replacementId)}
          onKeep={handleKeepNewDish}
        />
      ) : null}

      {/* Remaining Weekly Dishes (Each Swappable via Carousel) */}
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
            {remainingRecipes.map((recipe) => {
              const isSwapping = swappingRecipeId === recipe.id;
              const alternatives = getSwapCandidates(
                plan,
                allRecipes,
                settings,
                recipe.id,
              ).filter((candidate) => candidate.id !== recipe.id);

              return (
                <article
                  key={recipe.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-3 transition hover:border-slate-700"
                >
                  <div className="flex items-center gap-3">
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
                        <div className="flex shrink-0 items-center gap-1.5">
                          {alternatives.length > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setSwappingRecipeId(isSwapping ? null : recipe.id)
                              }
                              className={
                                isSwapping
                                  ? "rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-2 py-1 text-xs font-semibold text-emerald-200"
                                  : "rounded-lg border border-slate-700 bg-slate-950/70 px-2 py-1 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
                              }
                            >
                              Swap
                            </button>
                          ) : null}
                          <Link
                            to="/cook/$recipeId"
                            params={{ recipeId: recipe.id }}
                            className="inline-flex items-center rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                          >
                            Cook →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isSwapping && alternatives.length > 0 ? (
                    <MealSwapCarousel
                      alternatives={alternatives}
                      onSelect={(replacementId) =>
                        handleReplaceDish(recipe.id, replacementId)
                      }
                      onClose={() => setSwappingRecipeId(null)}
                    />
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
