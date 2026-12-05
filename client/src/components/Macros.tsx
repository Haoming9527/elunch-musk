import type { Macros, Recipe } from "@elunch/shared";
import { useState } from "react";

function CarbsIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 17V4" />
      <path d="M10 6.5C8 6.5 6.5 5 6.5 3.2C8.3 3.2 10 4.6 10 6.5Z" />
      <path d="M10 6.5C12 6.5 13.5 5 13.5 3.2C11.7 3.2 10 4.6 10 6.5Z" />
      <path d="M10 10.5C7.8 10.5 6 9 6 7C8 7 10 8.5 10 10.5Z" />
      <path d="M10 10.5C12.2 10.5 14 9 14 7C12 7 10 8.5 10 10.5Z" />
      <path d="M10 14.5C7.8 14.5 6 13 6 11C8 11 10 12.5 10 14.5Z" />
      <path d="M10 14.5C12.2 14.5 14 13 14 11C12 11 10 12.5 10 14.5Z" />
    </svg>
  );
}

function FatsIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 2.5C10 2.5 4.5 8.6 4.5 12.5C4.5 15.5 7 17.5 10 17.5C13 17.5 15.5 15.5 15.5 12.5C15.5 8.6 10 2.5 10 2.5Z" />
      <path d="M7.5 13C7.7 14.2 8.7 15 10 15" />
    </svg>
  );
}

function ProteinIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M11 2L4.5 11H10L9 18L15.5 9H10L11 2Z" />
    </svg>
  );
}

function UtensilsIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  );
}

export function MacroPills({
  macros,
  compact = false,
}: {
  macros: Macros;
  compact?: boolean;
}) {
  const pillClass = compact
    ? "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium tabular-nums"
    : "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tabular-nums";
  const iconClass = compact ? "h-3 w-3 shrink-0" : "h-3.5 w-3.5 shrink-0";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`${pillClass} border-sky-500/30 bg-sky-500/10 text-sky-200`}
        title="Carbs"
      >
        <CarbsIcon className={`${iconClass} text-sky-400`} />
        <span>C {Math.round(macros.carbsGrams)}g</span>
      </span>
      <span
        className={`${pillClass} border-amber-500/30 bg-amber-500/10 text-amber-200`}
        title="Fats"
      >
        <FatsIcon className={`${iconClass} text-amber-400`} />
        <span>F {Math.round(macros.fatsGrams)}g</span>
      </span>
      <span
        className={`${pillClass} border-emerald-500/30 bg-emerald-500/10 text-emerald-200`}
        title="Protein"
      >
        <ProteinIcon className={`${iconClass} text-emerald-400`} />
        <span>P {Math.round(macros.proteinGrams)}g</span>
      </span>
    </div>
  );
}

type MacroChartTab = "today" | "week" | "planned";

function estimateKcal(macros: Macros): number {
  return Math.round(
    macros.carbsGrams * 4 + macros.fatsGrams * 9 + macros.proteinGrams * 4,
  );
}

export function CookedMacroChart({
  today,
  week,
  todayCount,
  weekCount,
  plannedWeekMacros,
}: {
  today: Macros;
  week: Macros;
  todayCount: number;
  weekCount: number;
  plannedWeekMacros: Macros;
}) {
  const [tab, setTab] = useState<MacroChartTab>(() =>
    todayCount > 0 ? "today" : "week",
  );

  const activeMacros =
    tab === "today" ? today : tab === "week" ? week : plannedWeekMacros;

  const carbs = Math.max(0, Math.round(activeMacros.carbsGrams));
  const fats = Math.max(0, Math.round(activeMacros.fatsGrams));
  const protein = Math.max(0, Math.round(activeMacros.proteinGrams));
  const totalGrams = carbs + fats + protein;
  const kcal = estimateKcal(activeMacros);

  const carbsPct = totalGrams > 0 ? Math.round((carbs / totalGrams) * 100) : 0;
  const fatsPct = totalGrams > 0 ? Math.round((fats / totalGrams) * 100) : 0;
  const proteinPct =
    totalGrams > 0 ? Math.max(0, 100 - carbsPct - fatsPct) : 0;

  // SVG Donut geometry
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const carbsLen = totalGrams > 0 ? (carbs / totalGrams) * circumference : 0;
  const fatsLen = totalGrams > 0 ? (fats / totalGrams) * circumference : 0;
  const proteinLen =
    totalGrams > 0 ? (protein / totalGrams) * circumference : 0;

  const subtitle =
    tab === "today"
      ? `${todayCount} ${todayCount === 1 ? "meal" : "meals"} cooked`
      : tab === "week"
        ? `${weekCount} ${weekCount === 1 ? "meal" : "meals"} cooked`
        : "This week's plan";

  const rows = [
    {
      key: "C",
      label: "C",
      grams: carbs,
      pct: carbsPct,
      icon: <CarbsIcon className="h-3.5 w-3.5 text-sky-400" />,
      textColor: "text-sky-300",
      barColor: "bg-sky-400",
    },
    {
      key: "F",
      label: "F",
      grams: fats,
      pct: fatsPct,
      icon: <FatsIcon className="h-3.5 w-3.5 text-amber-400" />,
      textColor: "text-amber-300",
      barColor: "bg-amber-400",
    },
    {
      key: "P",
      label: "P",
      grams: protein,
      pct: proteinPct,
      icon: <ProteinIcon className="h-3.5 w-3.5 text-emerald-400" />,
      textColor: "text-emerald-300",
      barColor: "bg-emerald-400",
    },
  ];

  const tabs: { id: MacroChartTab; label: string }[] = [
    { id: "today", label: "Today" },
    { id: "week", label: "Week" },
    { id: "planned", label: "Planned" },
  ];

  return (
    <section
      aria-label="Cooked macro summary"
      className="card-surface rounded-2xl border border-slate-800 bg-slate-900 p-3.5"
    >
      {/* Top Row: Title + Compact Pill Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-300">
            Macros
          </h2>
          <p className="text-[11px] text-slate-400 tabular-nums">{subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label="Macro timeframe"
          className="inline-flex rounded-lg border border-slate-800 bg-slate-950/80 p-0.5"
        >
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={
                  active
                    ? "rounded-md bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition"
                    : "rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:text-slate-200"
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Visual: Donut + Legend Rows */}
      <div className="mt-3 flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0">
          <svg
            viewBox="0 0 100 100"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={
              totalGrams > 0
                ? `${kcal} kilocalories: ${carbsPct}% carbs, ${fatsPct}% fats, ${proteinPct}% protein`
                : "No macros logged yet"
            }
          >
            {totalGrams === 0 ? (
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="currentColor"
                className="text-slate-700"
                strokeWidth="9"
                strokeDasharray="5 5"
              />
            ) : (
              <>
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-800"
                  strokeWidth="10"
                />
                {carbsLen > 0 ? (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="10"
                    strokeDasharray={`${carbsLen} ${circumference}`}
                    strokeDashoffset={0}
                  />
                ) : null}
                {fatsLen > 0 ? (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="10"
                    strokeDasharray={`${fatsLen} ${circumference}`}
                    strokeDashoffset={-carbsLen}
                  />
                ) : null}
                {proteinLen > 0 ? (
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="10"
                    strokeDasharray={`${proteinLen} ${circumference}`}
                    strokeDashoffset={-(carbsLen + fatsLen)}
                  />
                ) : null}
              </>
            )}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-base font-bold leading-none text-slate-100 tabular-nums">
              {kcal}
            </span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              kcal
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          {rows.map((row) => (
            <div key={row.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${row.textColor}`}
                >
                  {row.icon}
                  <span>{row.label}</span>
                </span>
                <span className="text-slate-200">
                  <span className="font-semibold">{row.grams}g</span>
                  <span className="ml-1.5 text-[11px] text-slate-400">
                    {row.pct}%
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full ${row.barColor} transition-all duration-300`}
                  style={{ width: `${row.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Horizontal Macro Proportion Bar */}
      <div
        className="mt-3 flex h-2 w-full overflow-hidden rounded-full bg-slate-800"
        aria-hidden="true"
      >
        {totalGrams > 0 ? (
          <>
            <div
              className="h-full bg-sky-400 transition-all duration-300"
              style={{ width: `${carbsPct}%` }}
            />
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${fatsPct}%` }}
            />
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${proteinPct}%` }}
            />
          </>
        ) : null}
      </div>
    </section>
  );
}

export function RecipeImage({
  recipe,
  className = "h-20 w-20 rounded-xl object-cover",
}: {
  recipe: Pick<Recipe, "id" | "title" | "imageUrl">;
  className?: string;
}) {
  const src = recipe.imageUrl || `/images/recipes/${recipe.id}.png`;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showFallback = failedSrc === src;

  if (showFallback) {
    return (
      <div
        role="img"
        aria-label={recipe.title}
        className={`flex items-center justify-center border border-slate-800 bg-gradient-to-br from-emerald-950/80 via-slate-900 to-slate-950 text-emerald-400/70 ${className}`}
      >
        <UtensilsIcon className="h-7 w-7" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={recipe.title}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={`bg-slate-900 ${className}`}
    />
  );
}
