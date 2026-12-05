import {
  Link,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { AppShell } from "./components/AppShell";
import { LandingPage } from "./components/landing/LandingPage";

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


function SetupPage() {
  return (
    <PlaceholderCard
      slice="Coming in Slice 1"
      title="Zero-Login Setup"
      description="Configure your weekly shop day and time, meals per week, and dietary exclusions in under two minutes — saved locally in your browser."
    />
  );
}

function PlanPage() {
  return (
    <PlaceholderCard
      slice="Coming in Slice 1 & 4"
      title="Weekly Lunch Plan"
      description="View your solo-portion ≤25-minute meals with C / F / P macro pills, keep or swap the highlighted New Dish, or ask for an AI Suggested Recipe."
    >
      <Link
        to="/cook/$recipeId"
        params={{ recipeId: "starter-1" }}
        className="inline-flex items-center rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
      >
        Preview Cook Route
      </Link>
    </PlaceholderCard>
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
  return (
    <PlaceholderCard
      slice="Coming in Slice 3"
      title="Hands-Free Voice Cooking"
      description={`Gemini Live voice sous-chef with Screen Wake Lock, timers, and barge-in support for recipe "${recipeId}".`}
    >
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
