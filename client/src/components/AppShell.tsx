import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fetchHealth } from "../lib/api";

type ThemeMode = "dark" | "light";
const THEME_STORAGE_KEY = "elunch_v1_theme";

function readInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return "dark";
}

function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "light" ? "#f6f1e7" : "#121110");
    }
  }, [theme]);

  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? "dark" : "light")}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Switch to dark navy mode" : "Switch to pastel light mode"}
      className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60"
    >
      {isLight ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5 text-amber-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5 text-sky-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )}
      <span>{isLight ? "Light" : "Dark"}</span>
    </button>
  );
}

function ApiHealthDot() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
    retry: 1,
    refetchInterval: 30_000,
  });

  if (isPending) {
    return (
      <span
        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-800 bg-slate-900"
        title="Checking server connection..."
      >
        <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
      </span>
    );
  }

  if (isError || !data) {
    return (
      <button
        type="button"
        onClick={() => void refetch()}
        className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-950/60 px-2.5 py-1 text-xs font-medium text-rose-200 transition hover:opacity-90"
        title="Server offline — tap to retry"
      >
        <span className="h-2 w-2 rounded-full bg-rose-400" />
        Offline
      </button>
    );
  }

  return (
    <span
      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-800 bg-slate-900"
      title={`Connected · ${data.ts}`}
      aria-label="Server connected"
    >
      <span className="h-2 w-2 rounded-full bg-emerald-400" />
    </span>
  );
}

function NavIcon({ to }: { to: "/plan" | "/groceries" | "/setup" }) {
  if (to === "/plan") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="17" rx="3" />
        <path d="M8 2v4M16 2v4M3 10h18" />
      </svg>
    );
  }
  if (to === "/groceries") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4" />
    </svg>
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
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/90 px-4 py-3 backdrop-blur-md">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-100"
        >
          <img
            src="/icons/elunchmusk.jpeg"
            alt="E-lunch Musk"
            className="h-8 w-8 rounded-xl object-cover ring-1 ring-slate-700/70"
          />
          <span className="font-display text-lg">E-lunch Musk</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <ApiHealthDot />
        </div>
      </header>

      <main className="flex-1 px-4 pb-24 pt-5">
        <Outlet />
      </main>

      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-20 border-t border-slate-800/80 bg-slate-950/95 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-1 px-3 py-2">
          {navTabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className="flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium text-slate-400 transition hover:text-slate-100"
              activeProps={{
                className:
                  "flex flex-col items-center justify-center gap-1 rounded-xl bg-emerald-500/15 py-1.5 text-[11px] font-semibold text-emerald-300",
              }}
            >
              <NavIcon to={tab.to} />
              <span>{tab.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
