import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { fetchHealth } from "../lib/api";

function ApiHealthBadge() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
    retry: 1,
    refetchInterval: 30_000,
  });

  if (isPending) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300">
        <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
        API Checking
      </span>
    );
  }

  if (isError || !data) {
    return (
      <button
        type="button"
        onClick={() => void refetch()}
        className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-950/60 px-2.5 py-1 text-xs font-medium text-rose-200 transition hover:bg-rose-900/60"
        title="Tap to retry API health check"
      >
        <span className="h-2 w-2 rounded-full bg-rose-400" />
        API Offline
      </button>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/60 px-2.5 py-1 text-xs font-medium text-emerald-200"
      title={`Healthy at ${data.ts}`}
    >
      <span className="h-2 w-2 rounded-full bg-emerald-400" />
      API Online
    </span>
  );
}

const navTabs = [
  { to: "/plan", label: "Plan" },
  { to: "/groceries", label: "Groceries" },
  { to: "/setup", label: "Setup" },
] as const;

export function AppShell() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  if (pathname === "/") {
    return <Outlet />;
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/90 px-4 py-3 backdrop-blur">
        <Link
          to="/"
          className="flex items-center gap-2 text-base font-semibold tracking-tight text-white"
        >
          <img
            src="/icons/elunchmusk.jpeg"
            alt="E-lunch Musk"
            className="h-7 w-7 rounded-lg object-cover"
          />
          <span>E-lunch Musk</span>
        </Link>
        <ApiHealthBadge />
      </header>

      <main className="flex-1 px-4 pb-24 pt-5">
        <Outlet />
      </main>

      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 backdrop-blur"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3 px-2 py-2">
          {navTabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className="flex flex-col items-center justify-center rounded-xl py-2 text-xs font-medium text-slate-400 transition hover:text-slate-100"
              activeProps={{
                className:
                  "flex flex-col items-center justify-center rounded-xl bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-300",
              }}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
