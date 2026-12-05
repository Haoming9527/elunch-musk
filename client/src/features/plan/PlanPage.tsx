import {
  generateWeeklyPlan,
  matchesDietaryExclusions,
  replaceMealInPlan,
  summarizeCookLogMacros,
  type Macros,
  type Recipe,
  type WeeklyPlan,
} from "@elunch/shared";
import { Link } from "@tanstack/react-router";
import { Suspense, lazy, useRef, useState } from "react";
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
import { AiRecipeModal } from "./AiRecipeModal";

const ExplodableDish3D = lazy(() => import("./ExplodableDish3D"));

function NewDishCarouselCard({
  candidates,
  activeIndex,
  onChangeIndex,
  currentDish,
  isKept,
  isInMoreThisWeek,
  onPick,
  onKeep,
}: {
  candidates: Recipe[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  currentDish: Recipe;
  isKept: boolean;
  isInMoreThisWeek: boolean;
  onPick: (recipeId: string) => void;
  onKeep: () => void;
}) {
  const touchStartX = useRef<number | null>(null);
  const [show3D, setShow3D] = useState(false);

  const safeIndex =
    candidates.length > 0
      ? ((activeIndex % candidates.length) + candidates.length) %
        candidates.length
      : 0;
  const activeRecipe = candidates[safeIndex] ?? currentDish;
  const isViewingCurrent = activeRecipe.id === currentDish.id;
  const canBrowse = candidates.length > 1;

  const step = (delta: number) => {
    if (!canBrowse) return;
    onChangeIndex(
      (safeIndex + delta + candidates.length) % candidates.length,
    );
  };

  return (
    <section
      aria-label="Dish carousel"
      className="card-surface overflow-hidden rounded-2xl border border-emerald-500/40 bg-slate-900"
    >
      {/* Swipeable / Clickable Photo Carousel or Interactive 3D Layers */}
      {show3D ? (
        <div className="relative">
          {/* Top overlay bar for 3D mode */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/90 px-3 py-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              {isViewingCurrent
                ? isKept
                  ? "New Dish • Kept ✓"
                  : "New Dish"
                : isInMoreThisWeek
                  ? "In This Week"
                  : "Option"}
            </span>
            <div className="flex items-center gap-1.5">
              {canBrowse ? (
                <div className="inline-flex items-center overflow-hidden rounded-full border border-slate-700 bg-slate-900">
                  <button
                    type="button"
                    aria-label="Previous dish option"
                    onClick={() => step(-1)}
                    className="px-2 py-0.5 text-xs font-bold text-slate-200 transition hover:bg-slate-800 hover:text-emerald-300"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Next dish option"
                    onClick={() => step(1)}
                    className="border-l border-slate-700 px-2 py-0.5 text-xs font-bold text-slate-200 transition hover:bg-slate-800 hover:text-emerald-300"
                  >
                    ›
                  </button>
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => setShow3D(false)}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
              >
                📷 Photo
              </button>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="flex h-64 items-center justify-center bg-slate-950 text-xs font-medium text-slate-400 sm:h-72">
                Loading 3D dish layers…
              </div>
            }
          >
            <ExplodableDish3D
              recipe={activeRecipe}
              className="rounded-none border-0"
            />
          </Suspense>
        </div>
      ) : (
        <div
          className="relative select-none"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const dx = endX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) >= 40) {
              step(dx < 0 ? 1 : -1);
            }
          }}
        >
          <RecipeImage
            recipe={activeRecipe}
            className="h-48 w-full object-cover transition-opacity duration-200"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

          {/* Top badges + 3D Layers toggle */}
          <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 backdrop-blur-sm">
              {isViewingCurrent
                ? isKept
                  ? "New Dish • Kept ✓"
                  : "New Dish"
                : isInMoreThisWeek
                  ? "In This Week"
                  : "Option"}
            </span>
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShow3D(true)}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-400/45 bg-black/70 px-2.5 py-0.5 text-xs font-semibold text-emerald-200 backdrop-blur-sm transition hover:border-emerald-300 hover:bg-black/85"
              >
                🧊 3D Layers
              </button>
              <span className="rounded-full border border-white/20 bg-black/65 px-2.5 py-0.5 text-xs font-semibold text-white tabular-nums backdrop-blur-sm">
                {activeRecipe.activeMinutes}m
              </span>
            </div>
          </div>

          {/* Left / Right carousel arrows */}
          {canBrowse ? (
            <>
              <button
                type="button"
                aria-label="Previous dish option"
                onClick={() => step(-1)}
                className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/60 text-lg font-bold text-white backdrop-blur-sm transition hover:border-emerald-400 hover:bg-black/80"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next dish option"
                onClick={() => step(1)}
                className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/60 text-lg font-bold text-white backdrop-blur-sm transition hover:border-emerald-400 hover:bg-black/80"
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
                  onClick={() => onChangeIndex(idx)}
                  className={
                    idx === safeIndex
                      ? "h-1.5 w-5 rounded-full bg-emerald-400 transition-all"
                      : "h-1.5 w-1.5 rounded-full bg-slate-400/70 transition-all hover:bg-slate-200"
                  }
                />
              ))}
            </div>
          ) : null}
        </div>
      )}

      {/* Active Slide Info & Actions */}
      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-slate-100">
            {activeRecipe.title}
          </h2>
          {canBrowse ? (
            <span className="shrink-0 text-[11px] font-medium text-slate-400 tabular-nums">
              {safeIndex + 1}/{candidates.length}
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
              className="flex items-center justify-center rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-400"
            >
              Cook →
            </Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onPick(activeRecipe.id)}
            className="mt-3.5 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-400"
          >
            {isInMoreThisWeek ? "Move to New Dish" : "Pick This Dish"}
          </button>
        )}
      </div>
    </section>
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

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  if (!settings || !plan) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center shadow-sm">
        <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          Zero-Login Setup
        </span>
        <h1 className="mt-3 text-xl font-bold tracking-tight text-slate-100">
          Build your weekly lunch plan
        </h1>
        <p className="mt-1.5 text-sm text-slate-300">
          Shop day, dishes/week, and exclusions — saved locally.
        </p>
        <Link
          to="/setup"
          className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400"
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
  const remainingIds = new Set(remainingRecipes.map((r) => r.id));

  // Full list of eligible recipes for the carousel:
  // current New Dish first, then all unused eligible recipes, then the other dishes in More This Week.
  const eligibleRecipes = allRecipes.filter(
    (r) => !matchesDietaryExclusions(r, settings.dietaryExclusions),
  );
  const carouselCandidates: Recipe[] = newDish
    ? [
        newDish,
        ...eligibleRecipes.filter(
          (r) => r.id !== newDish.id && !remainingIds.has(r.id),
        ),
        ...remainingRecipes,
      ]
    : eligibleRecipes;

  const safeCarouselIndex =
    carouselCandidates.length > 0
      ? ((carouselIndex % carouselCandidates.length) +
          carouselCandidates.length) %
        carouselCandidates.length
      : 0;
  const activeCarouselRecipe =
    carouselCandidates[safeCarouselIndex] ?? newDish ?? null;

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

  const handlePickFromCarousel = (replacementId: string) => {
    if (!newDish || replacementId === newDish.id) return;

    let nextPlan: WeeklyPlan;
    if (plan.recipeIds.includes(replacementId)) {
      // Trade slots between current newDish and the selected More This Week dish
      const nextIds = plan.recipeIds.map((id) => {
        if (id === newDish.id) return replacementId;
        if (id === replacementId) return newDish.id;
        return id;
      });
      nextPlan = {
        ...plan,
        recipeIds: nextIds,
        newDishId: replacementId,
        newDishKept: false,
      };
    } else {
      nextPlan = replaceMealInPlan(plan, newDish.id, replacementId);
    }

    setPlan(savePlan(nextPlan));
    setCarouselIndex(0);
  };

  // One-click swap on any "More This Week" card:
  // Swaps this card straight with the current selection in the carousel.
  const handleSwapWithCarousel = (targetRecipeId: string) => {
    if (!activeCarouselRecipe || activeCarouselRecipe.id === targetRecipeId) {
      return;
    }

    let nextPlan: WeeklyPlan;
    if (plan.recipeIds.includes(activeCarouselRecipe.id)) {
      // Trade places with the dish currently selected in the carousel (e.g. New Dish)
      const nextIds = plan.recipeIds.map((id) => {
        if (id === targetRecipeId) return activeCarouselRecipe.id;
        if (id === activeCarouselRecipe.id) return targetRecipeId;
        return id;
      });
      const swappedWithNewDish = plan.newDishId === activeCarouselRecipe.id;
      nextPlan = {
        ...plan,
        recipeIds: nextIds,
        newDishId: swappedWithNewDish ? targetRecipeId : plan.newDishId,
        newDishKept: swappedWithNewDish ? false : plan.newDishKept,
      };
    } else {
      // Put the carousel's current preview dish straight into this More This Week slot
      nextPlan = replaceMealInPlan(plan, targetRecipeId, activeCarouselRecipe.id);
    }

    setPlan(savePlan(nextPlan));
    setCarouselIndex(0);
  };

  const handleRegenerateWeek = () => {
    const fresh = generateWeeklyPlan(allRecipes, settings, cookLog);
    const saved = savePlan({
      ...fresh,
      customRecipes: plan.customRecipes,
    });
    setPlan(saved);
    setCarouselIndex(0);
  };

  const handleAddAiRecipe = (recipe: Recipe) => {
    const nextCustomRecipes = [
      ...plan.customRecipes.filter((item) => item.id !== recipe.id),
      recipe,
    ];
    const nextRecipeIds = plan.recipeIds.includes(recipe.id)
      ? plan.recipeIds
      : [...plan.recipeIds, recipe.id];
    const updated = savePlan({
      ...plan,
      customRecipes: nextCustomRecipes,
      recipeIds: nextRecipeIds,
    });
    setPlan(updated);
  };

  const handleReplaceWithAiRecipe = (
    targetRecipeId: string,
    recipe: Recipe,
  ) => {
    const nextCustomRecipes = [
      ...plan.customRecipes.filter((item) => item.id !== recipe.id),
      recipe,
    ];
    const nextRecipeIds = plan.recipeIds.map((id) =>
      id === targetRecipeId ? recipe.id : id,
    );
    const replacedNewDish = plan.newDishId === targetRecipeId;
    const updated = savePlan({
      ...plan,
      customRecipes: nextCustomRecipes,
      recipeIds: nextRecipeIds,
      newDishId: replacedNewDish ? recipe.id : plan.newDishId,
      newDishKept: replacedNewDish ? false : plan.newDishKept,
    });
    setPlan(updated);
    if (replacedNewDish) {
      setCarouselIndex(0);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <h1 className="truncate text-2xl font-bold tracking-tight text-slate-100">
            Weekly Plan
          </h1>
          <span className="shrink-0 text-xs font-medium text-slate-400 tabular-nums">
            {plannedRecipes.length}{" "}
            {plannedRecipes.length === 1 ? "dish" : "dishes"}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsAiModalOpen(true)}
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-2 text-xs font-semibold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/25"
          >
            ✨ AI Recipe
          </button>
          <button
            type="button"
            onClick={handleRegenerateWeek}
            className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60 hover:text-slate-100"
          >
            Shuffle Week
          </button>
        </div>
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
          candidates={carouselCandidates}
          activeIndex={safeCarouselIndex}
          onChangeIndex={setCarouselIndex}
          currentDish={newDish}
          isKept={plan.newDishKept}
          isInMoreThisWeek={
            activeCarouselRecipe
              ? remainingIds.has(activeCarouselRecipe.id)
              : false
          }
          onPick={handlePickFromCarousel}
          onKeep={handleKeepNewDish}
        />
      ) : null}

      {/* Remaining Weekly Dishes (1-Click Swap Straight Into Current Carousel Selection) */}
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
              className="mt-3 inline-flex items-center rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-400"
            >
              Adjust Exclusions
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {remainingRecipes.map((recipe) => {
              const canSwap =
                Boolean(activeCarouselRecipe) &&
                activeCarouselRecipe?.id !== recipe.id;

              return (
                <article
                  key={recipe.id}
                  className="card-surface flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3 transition hover:border-slate-700"
                >
                  <RecipeImage
                    recipe={recipe}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display line-clamp-2 text-[15px] font-semibold leading-snug text-slate-100">
                        {recipe.title}
                      </h3>
                      <span className="shrink-0 rounded-full border border-slate-700 bg-slate-950/70 px-2 py-0.5 text-[11px] font-medium text-slate-300 tabular-nums">
                        {recipe.activeMinutes}m
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <MacroPills macros={recipe.macros} compact />
                      <div className="flex shrink-0 items-center gap-1.5">
                        {canSwap ? (
                          <button
                            type="button"
                            onClick={() => handleSwapWithCarousel(recipe.id)}
                            title={
                              activeCarouselRecipe
                                ? `Swap with ${activeCarouselRecipe.title}`
                                : "Swap with carousel selection"
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950/70 px-2 py-1 text-xs font-semibold text-slate-300 transition hover:border-emerald-400 hover:text-slate-100"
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
                </article>
              );
            })}
          </div>
        )}
      </section>

      <AiRecipeModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        dietaryExclusions={settings.dietaryExclusions}
        existingTitles={allRecipes.map((recipe) => recipe.title)}
        plannedRecipes={plannedRecipes}
        onAddRecipe={handleAddAiRecipe}
        onReplaceRecipe={handleReplaceWithAiRecipe}
      />
    </div>
  );
}
