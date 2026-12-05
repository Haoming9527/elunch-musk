import {
  Link,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AppShell } from "./components/AppShell";
import { MacroPills, RecipeImage } from "./components/Macros";
import { GroceriesPage } from "./features/groceries/GroceriesPage";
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
    <section className="card-surface rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
        {slice}
      </span>
      <h1 className="mt-3 text-xl font-bold tracking-tight text-slate-100">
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
  const allRecipes = getAllRecipes(plan);

  if (!settings) {
    const previewDishes = allRecipes.slice(0, 3);
    return (
      <div className="space-y-4">
        <section className="card-surface rounded-2xl border border-emerald-500/35 bg-slate-900 p-5">
          <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
            Zero-Login • Local-First
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-100">
            Solo lunches, hands-free.
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            ≤25 min dishes • C / F / P macros • 1 new dish every week.
          </p>

          {previewDishes.length > 0 ? (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {previewDishes.map((dish) => (
                <RecipeImage
                  key={dish.id}
                  recipe={dish}
                  className="aspect-square w-full rounded-xl object-cover"
                />
              ))}
            </div>
          ) : null}

          <Link
            to="/setup"
            className="mt-4 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400"
          >
            Get Started (&lt;2 min)
          </Link>
        </section>
      </div>
    );
  }

  const recipeById = new Map(allRecipes.map((recipe) => [recipe.id, recipe]));
  const plannedDishes = (plan?.recipeIds ?? [])
    .map((id) => recipeById.get(id))
    .filter((recipe): recipe is NonNullable<typeof recipe> => Boolean(recipe));
  const previewDishes =
    plannedDishes.length > 0 ? plannedDishes.slice(0, 3) : allRecipes.slice(0, 3);
  const mealCount = plan?.recipeIds.length ?? settings.mealsPerWeek;
  const firstRecipeId = plan?.newDishId ?? plan?.recipeIds[0] ?? "starter-1";

  return (
    <div className="space-y-4">
      <section className="card-surface rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
          Week Ready
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-100">
          Solo lunches, hands-free.
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          <span className="font-semibold text-emerald-300">
            {mealCount} {mealCount === 1 ? "meal" : "meals"}
          </span>{" "}
          lined up this week.
        </p>

        {previewDishes.length > 0 ? (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {previewDishes.map((dish) => (
              <Link
                key={dish.id}
                to="/cook/$recipeId"
                params={{ recipeId: dish.id }}
                className="group relative overflow-hidden rounded-xl"
              >
                <RecipeImage
                  recipe={dish}
                  className="aspect-square w-full rounded-xl object-cover transition group-hover:scale-105"
                />
                <span className="absolute bottom-1.5 right-1.5 rounded-full bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums backdrop-blur-sm">
                  {dish.activeMinutes}m
                </span>
              </Link>
            ))}
          </div>
        ) : null}

        <Link
          to="/plan"
          className="mt-4 flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400"
        >
          Open Weekly Plan
        </Link>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <Link
            to="/groceries"
            className="rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-3 text-sm font-semibold text-slate-100 transition hover:border-emerald-500/60"
          >
            Groceries
            <span className="mt-0.5 block text-xs font-normal text-slate-400">
              Fridge &amp; Pantry check
            </span>
          </Link>
          <Link
            to="/setup"
            className="rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-3 text-sm font-semibold text-slate-100 transition hover:border-emerald-500/60"
          >
            Preferences
            <span className="mt-0.5 block text-xs font-normal text-slate-400">
              {settings.mealsPerWeek} meals / wk
            </span>
          </Link>
          <Link
            to="/cook/$recipeId"
            params={{ recipeId: firstRecipeId }}
            className="col-span-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-3 text-sm font-semibold text-slate-100 transition hover:border-emerald-500/60"
          >
            Jump to Cook Mode
            <span className="mt-0.5 block text-xs font-normal text-slate-400">
              Hands-free voice sous-chef
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

function CookPage() {
  const { recipeId } = cookRoute.useParams();
  const recipe = getAllRecipes(getPlan()).find((item) => item.id === recipeId);

  return (
    <PlaceholderCard
      slice="Voice Sous-Chef"
      title={recipe ? recipe.title : "Hands-Free Voice Cooking"}
      description={
        recipe
          ? `Voice sous-chef with timers and barge-in for this ${recipe.activeMinutes}m dish.`
          : `Voice sous-chef with timers and barge-in for "${recipeId}".`
      }
    >
      {recipe ? (
        <div className="mb-4 space-y-3">
          <RecipeImage
            recipe={recipe}
            className="h-44 w-full rounded-xl object-cover"
          />
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Per serving</span>
              <span className="tabular-nums">
                {recipe.activeMinutes}m • {recipe.steps.length} steps
              </span>
            </div>
            <MacroPills macros={recipe.macros} />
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
