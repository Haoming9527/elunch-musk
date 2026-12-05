import {
  Link,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AppShell } from "./components/AppShell";
import { PlanPage } from "./features/plan/PlanPage";
import { SetupPage } from "./features/setup/SetupPage";
import { getAllRecipes, getPlan, getSettings } from "./store/localStore";

function PlaceholderCard({
  slice,
  title,
  description,
  children,
}: {
  slice: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm">
      <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
        {slice}
      </span>
      <h1 className="mt-3 text-xl font-bold tracking-tight text-white">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">
        {description}
      </p>
      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}

function HomePage() {
  const settings = getSettings();
  const plan = getPlan();

  if (!settings) {
    return (
      <div className="space-y-4">
        <section className="rounded-2xl border border-emerald-500/40 bg-gradient-to-b from-emerald-950/40 to-slate-900/80 p-5 shadow-sm">
          <span className="inline-block rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
            Zero-Login • Local-First PWA
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
            Solo lunches, hands-free.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Plan ≤25-minute single-serving lunches with per-meal C / F / P macros,
            a fresh weekly New Dish, and a deduplicated grocery list — no account
            needed.
          </p>
          <Link
            to="/setup"
            className="mt-5 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            Get Started (&lt;2 min)
          </Link>
        </section>
      </div>
    );
  }

  const mealCount = plan?.recipeIds.length ?? settings.mealsPerWeek;
  const firstRecipeId = plan?.newDishId ?? plan?.recipeIds[0] ?? "starter-1";

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm">
        <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
          Your Week Is Ready
        </span>
        <h1 className="mt-3 text-xl font-bold tracking-tight text-white">
          Solo lunches, hands-free.
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
          You have{" "}
          <span className="font-semibold text-emerald-300">
            {mealCount} {mealCount === 1 ? "meal" : "meals"}
          </span>{" "}
          lined up this week. Jump straight into your plan or tweak your preferences.
        </p>

        <Link
          to="/plan"
          className="mt-4 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
        >
          Open Weekly Plan
        </Link>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <Link
            to="/groceries"
            className="rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-3 text-sm font-medium text-white transition hover:border-emerald-500/60"
          >
            Groceries
            <span className="mt-0.5 block text-xs text-slate-400">
              Slice 2 &amp; 5
            </span>
          </Link>
          <Link
            to="/setup"
            className="rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-3 text-sm font-medium text-white transition hover:border-emerald-500/60"
          >
            Preferences
            <span className="mt-0.5 block text-xs text-slate-400">
              {settings.mealsPerWeek} meals / wk
            </span>
          </Link>
          <Link
            to="/cook/$recipeId"
            params={{ recipeId: firstRecipeId }}
            className="col-span-2 rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-3 text-sm font-medium text-white transition hover:border-emerald-500/60"
          >
            Jump to Cook Mode
            <span className="mt-0.5 block text-xs text-slate-400">
              Hands-free voice preview (Slice 3)
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

function GroceriesPage() {
  return (
    <PlaceholderCard
      slice="Coming in Slice 2 & 5"
      title="Deduplicated Groceries"
      description="Merged weekly ingredients grouped by aisle with Already Have / In Cart toggles, plus pre-shop calendar, email, and Web Push nudges."
    />
  );
}

function CookPage() {
  const { recipeId } = cookRoute.useParams();
  const recipe = getAllRecipes(getPlan()).find((item) => item.id === recipeId);

  return (
    <PlaceholderCard
      slice="Coming in Slice 3 — Voice Sous-Chef"
      title={recipe ? recipe.title : "Hands-Free Voice Cooking"}
      description={
        recipe
          ? `Gemini Live voice sous-chef with Screen Wake Lock, timers, and barge-in support for this ${recipe.activeMinutes}-minute solo dish.`
          : `Gemini Live voice sous-chef with Screen Wake Lock, timers, and barge-in support for recipe "${recipeId}".`
      }
    >
      {recipe ? (
        <div className="mb-4 space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Per-serving macros</span>
            <span className="tabular-nums">
              {recipe.activeMinutes} min • {recipe.steps.length} steps
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs font-medium tabular-nums">
            <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-sky-200">
              C {Math.round(recipe.macros.carbsGrams)}g
            </span>
            <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-200">
              F {Math.round(recipe.macros.fatsGrams)}g
            </span>
            <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-200">
              P {Math.round(recipe.macros.proteinGrams)}g
            </span>
          </div>
        </div>
      ) : null}

      <Link
        to="/plan"
        className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500"
      >
        Back to Plan
      </Link>
    </PlaceholderCard>
  );
}

const rootRoute = createRootRoute({
  component: AppShell,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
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
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
