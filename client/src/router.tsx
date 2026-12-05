import type { Recipe } from "@elunch/shared";
import {
  Link,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Suspense, lazy, useState } from "react";
import { AppShell } from "./components/AppShell";
import { MacroPills, RecipeImage } from "./components/Macros";
import { LandingPage } from "./components/landing/LandingPage";
import { CookSession } from "./features/cook/CookSession";
import { sampleRecipe } from "./features/cook/sampleRecipe";
import { GroceriesPage } from "./features/groceries/GroceriesPage";
import { PlanPage } from "./features/plan/PlanPage";
import { SetupPage } from "./features/setup/SetupPage";

const ExplodableDish3D = lazy(
  () => import("./features/plan/ExplodableDish3D"),
);
import {
  getAllRecipes,
  getCookLog,
  getGroceriesState,
  getPlan,
  saveCookLog,
  saveGroceriesState,
} from "./store/localStore";

function CookPage() {
  const { recipeId } = cookRoute.useParams();
  const [show3D, setShow3D] = useState(false);
  const recipe =
    recipeId === sampleRecipe.id
      ? sampleRecipe
      : getAllRecipes(getPlan()).find((item) => item.id === recipeId);

  const handleFlagMissingIngredient = (itemName: string) => {
    const trimmed = itemName.trim();
    if (!trimmed) return;
    const prev = getGroceriesState();
    const exists = prev.carriedOverMissing.some(
      (entry) => entry.trim().toLowerCase() === trimmed.toLowerCase(),
    );
    if (!exists) {
      saveGroceriesState({
        ...prev,
        carriedOverMissing: [...prev.carriedOverMissing, trimmed],
      });
    }
  };

  const handleCompleteCooking = (cookedRecipe: Recipe) => {
    const prev = getCookLog();
    saveCookLog([
      ...prev,
      {
        recipeId: cookedRecipe.id,
        title: cookedRecipe.title,
        cookedAtIso: new Date().toISOString(),
        macros: cookedRecipe.macros,
      },
    ]);
  };

  const handleSavedTimePulse = (cookedRecipe: Recipe, savedTime: boolean) => {
    const prev = getCookLog();
    const lastIdx = [...prev]
      .reverse()
      .findIndex((entry) => entry.recipeId === cookedRecipe.id);
    if (lastIdx === -1) return;
    const actualIdx = prev.length - 1 - lastIdx;
    const updated = prev.map((entry, idx) =>
      idx === actualIdx
        ? {
            ...entry,
            savedTimePulse: (savedTime ? "yes" : "no") as "yes" | "no",
          }
        : entry,
    );
    saveCookLog(updated);
  };

  return (
    <div className="space-y-4">
      {recipe ? (
        <>
          {recipe.id !== sampleRecipe.id ? (
            <div className="card-surface space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-3">
              {show3D ? (
                <Suspense
                  fallback={
                    <div className="flex h-64 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-xs font-medium text-slate-400 sm:h-72">
                      Loading 3D dish layers…
                    </div>
                  }
                >
                  <ExplodableDish3D recipe={recipe} />
                </Suspense>
              ) : (
                <RecipeImage
                  recipe={recipe}
                  className="h-44 w-full rounded-xl object-cover"
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <MacroPills macros={recipe.macros} />
                <div
                  role="group"
                  aria-label="Dish preview mode"
                  className="inline-flex shrink-0 rounded-full border border-slate-700 bg-slate-950/80 p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={!show3D}
                    onClick={() => setShow3D(false)}
                    className={
                      !show3D
                        ? "rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition"
                        : "rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:text-slate-200"
                    }
                  >
                    Photo
                  </button>
                  <button
                    type="button"
                    aria-pressed={show3D}
                    onClick={() => setShow3D(true)}
                    className={
                      show3D
                        ? "rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition"
                        : "rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:text-slate-200"
                    }
                  >
                    🧊 3D Layers
                  </button>
                </div>
              </div>
            </div>
          ) : null}
          <CookSession
            key={recipe.id}
            recipe={recipe}
            onFlagMissingIngredient={handleFlagMissingIngredient}
            onCompleteCooking={handleCompleteCooking}
            onSavedTimePulse={handleSavedTimePulse}
          />
        </>
      ) : (
        <p className="text-sm text-slate-300">
          Recipe unavailable.{" "}
          <Link
            to="/cook/$recipeId"
            params={{ recipeId: sampleRecipe.id }}
            className="font-semibold text-emerald-300 underline"
          >
            Cook the sample recipe
          </Link>
        </p>
      )}
      <Link
        to="/plan"
        className="inline-flex rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-emerald-500/60"
      >
        Back to Plan
      </Link>
    </div>
  );
}

const rootRoute = createRootRoute({
  component: AppShell,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

const setupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/setup",
  component: SetupPage,
});

const planRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/plan",
  component: PlanPage,
});

const groceriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/groceries",
  component: GroceriesPage,
});

const cookRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cook/$recipeId",
  component: CookPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  setupRoute,
  planRoute,
  groceriesRoute,
  cookRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
