import {
  estimateGroceriesSpendSgd,
  mergeIngredients,
  type GroceriesState,
  type GroceryCategory,
  type GroceryItem,
  type Recipe,
  type VendorOffer,
} from "@elunch/shared";
import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useState, type FormEvent } from "react";
import { IngredientThumb } from "../../components/IngredientThumb";

const Kitchen3DView = lazy(() => import("./Kitchen3DView"));
import {
  buildWhatsAppShareUrl,
  formatShoppingListText,
  renderShoppingListPng,
} from "../../lib/shoppingExport";
import {
  getAllRecipes,
  getGroceriesState,
  getPlan,
  getSettings,
  saveGroceriesState,
} from "../../store/localStore";

type KitchenZone = "Fridge" | "Pantry";

const ZONE_META: Record<KitchenZone, { emoji: string; label: string }> = {
  Fridge: { emoji: "🧊", label: "Fridge" },
  Pantry: { emoji: "🫙", label: "Pantry" },
};

const KITCHEN_ZONES: readonly KitchenZone[] = ["Fridge", "Pantry"];

function categoryToZone(category: GroceryCategory): KitchenZone {
  return category === "Pantry" ? "Pantry" : "Fridge";
}

function capitalizeName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function formatQuantity(quantity: number | null, unit: string): string {
  const trimmedUnit = unit.trim();
  if (quantity === null) return trimmedUnit;
  const rounded = Number(quantity.toFixed(2));
  return trimmedUnit ? `${rounded} ${trimmedUnit}` : `${rounded}`;
}

function formatSgd(amount: number): string {
  return `S$${amount.toFixed(2)}`;
}

function HaveBuySwitch({
  isBuy,
  itemName,
  onToggle,
}: {
  isBuy: boolean;
  itemName: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isBuy}
      aria-label={`${itemName}: currently set to ${isBuy ? "Buy" : "Have"}`}
      onClick={onToggle}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/70 px-2 py-1 text-[11px] font-semibold transition hover:border-emerald-500/60"
    >
      <span className={isBuy ? "text-slate-400" : "text-slate-100"}>Have</span>
      <span
        aria-hidden="true"
        className={
          isBuy
            ? "relative inline-flex h-4 w-7 items-center rounded-full bg-emerald-500 transition-colors"
            : "relative inline-flex h-4 w-7 items-center rounded-full bg-slate-700 transition-colors"
        }
      >
        <span
          className={
            isBuy
              ? "inline-block h-3 w-3 translate-x-3.5 rounded-full bg-white shadow-sm transition-transform"
              : "inline-block h-3 w-3 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform"
          }
        />
      </span>
      <span className={isBuy ? "text-emerald-300" : "text-slate-400"}>Buy</span>
    </button>
  );
}

function VendorOffersDrawer({
  offers,
  bestVendorLabel,
}: {
  offers: VendorOffer[];
  bestVendorLabel: string | null;
}) {
  return (
    <div className="mt-2.5 rounded-xl border border-[#dfd5bc] bg-[#faf5e6] p-2.5 text-[#1c1917]">
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-[#6b6258]">
        <span>SG Price Comparison</span>
        <span>4 stores</span>
      </div>
      <ul className="space-y-1.5">
        {offers.map((offer) => {
          const listing = offer.bestListing;
          const isBest =
            bestVendorLabel !== null &&
            offer.vendorLabel === bestVendorLabel &&
            listing?.priceSgd != null;
          const href = listing?.url || offer.searchUrl;

          return (
            <li key={offer.vendorKey}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className={
                  isBest
                    ? "flex items-center justify-between gap-2 rounded-lg border border-[#86c5a3] bg-[#edf7f1] px-2.5 py-2 transition hover:border-[#2d6a4f]"
                    : "flex items-center justify-between gap-2 rounded-lg border border-[#e3dac4] bg-[#ffffff] px-2.5 py-2 transition hover:border-[#bfb396]"
                }
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-[#1c1917]">
                      {offer.vendorLabel}
                    </span>
                    {isBest ? (
                      <span className="rounded-full bg-[#d3eee0] px-1.5 py-0.5 text-[10px] font-semibold text-[#1b4332]">
                        Best
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#57534e]">
                    {listing
                      ? listing.title
                      : `Search ${offer.vendorLabel} ↗`}
                  </p>
                  {listing && (listing.weight || listing.pricePer100gSgd != null) ? (
                    <p className="mt-0.5 text-[10px] text-[#78716c] tabular-nums">
                      {[
                        listing.weight,
                        listing.pricePer100gSgd != null
                          ? `${formatSgd(listing.pricePer100gSgd)}/100g`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {listing?.priceSgd != null ? (
                    <span
                      className={
                        isBest
                          ? "text-xs font-bold text-[#1b4332] tabular-nums"
                          : "text-xs font-semibold text-[#292524] tabular-nums"
                      }
                    >
                      {formatSgd(listing.priceSgd)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#0369a1]">
                      Search
                    </span>
                  )}
                  <span aria-hidden="true" className="text-xs text-[#78716c]">
                    ↗
                  </span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function KitchenCheckRow({
  item,
  isOwned,
  onToggleOwned,
  onRemoveCarriedOver,
}: {
  item: GroceryItem;
  isOwned: boolean;
  onToggleOwned: () => void;
  onRemoveCarriedOver: () => void;
}) {
  const qtyText = formatQuantity(item.quantity, item.unit);

  return (
    <li
      className={
        isOwned
          ? "flex items-center justify-between gap-2.5 rounded-xl border border-slate-800/60 bg-slate-950/40 px-3 py-2.5 opacity-60 transition"
          : "card-surface flex items-center justify-between gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 transition"
      }
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <IngredientThumb name={item.name} category={item.category} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={
                isOwned
                  ? "text-sm font-medium text-slate-400 line-through"
                  : "text-sm font-semibold text-slate-100"
              }
            >
              {capitalizeName(item.name)}
            </span>
            {qtyText ? (
              <span
                className={
                  isOwned
                    ? "text-xs text-slate-400 line-through tabular-nums"
                    : "text-xs font-medium text-slate-300 tabular-nums"
                }
              >
                {qtyText}
              </span>
            ) : null}
          </div>

          {item.isCarriedOver ? (
            <span className="mt-1 inline-block rounded-full border border-amber-300/35 bg-amber-300/10 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
              Carried over
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <HaveBuySwitch
          isBuy={!isOwned}
          itemName={capitalizeName(item.name)}
          onToggle={onToggleOwned}
        />

        {item.isCarriedOver ? (
          <button
            type="button"
            onClick={onRemoveCarriedOver}
            aria-label={`Remove ${item.name}`}
            title={`Remove ${item.name}`}
            className="flex h-6 w-6 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/70 text-xs font-bold text-slate-400 transition hover:border-rose-500/50 hover:text-rose-200"
          >
            ×
          </button>
        ) : null}
      </div>
    </li>
  );
}

function ShoppingListRow({
  item,
  isExpanded,
  onToggleExpand,
  onMarkHave,
}: {
  item: GroceryItem;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onMarkHave: () => void;
}) {
  const qtyText = formatQuantity(item.quantity, item.unit);
  const catalogMatch = item.catalogMatch;
  const hasPrice = catalogMatch?.bestPriceSgd != null;

  return (
    <li className="border-b border-[#cde0f5] py-2 pl-4 pr-3 last:border-b-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <IngredientThumb name={item.name} category={item.category} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span
                className="text-[15px] font-semibold text-[#1c1917]"
                style={{
                  fontFamily:
                    '"Bradley Hand", "Segoe Print", "Chalkboard SE", Georgia, serif',
                }}
              >
                {capitalizeName(item.name)}
              </span>
              {qtyText ? (
                <span className="text-xs font-medium text-[#57534e] tabular-nums">
                  {qtyText}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {hasPrice && catalogMatch ? (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              className="inline-flex items-center gap-1 rounded-full border border-[#86c5a3] bg-[#edf7f1] px-2.5 py-1 text-[11px] font-semibold text-[#1b4332] tabular-nums shadow-xs transition hover:border-[#2d6a4f] hover:bg-[#dff1e7]"
            >
              <span>
                ~{formatSgd(catalogMatch.bestPriceSgd!)}
                {catalogMatch.bestVendorLabel
                  ? ` · ${catalogMatch.bestVendorLabel}`
                  : ""}
              </span>
              <span aria-hidden="true" className="text-[10px] text-[#2d6a4f]">
                {isExpanded ? "▴" : "▾"}
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={onMarkHave}
            title={`Mark ${item.name} as Have`}
            className="rounded-lg border border-[#c8bda2] bg-[#ffffff] px-2.5 py-1 text-[11px] font-semibold text-[#1c1917] shadow-xs transition hover:border-[#2d6a4f] hover:bg-[#2d6a4f] hover:text-[#ffffff]"
          >
            Got it
          </button>
        </div>
      </div>

      {isExpanded && catalogMatch && catalogMatch.vendorOffers.length > 0 ? (
        <div className="mt-2">
          <VendorOffersDrawer
            offers={catalogMatch.vendorOffers}
            bestVendorLabel={catalogMatch.bestVendorLabel}
          />
        </div>
      ) : null}
    </li>
  );
}

export function GroceriesPage() {
  const settings = getSettings();
  const plan = getPlan();
  const allRecipes = getAllRecipes(plan);

  const [groceriesState, setGroceriesState] = useState<GroceriesState>(() =>
    getGroceriesState(),
  );
  const [viewMode, setViewMode] = useState<"list" | "3d">("list");
  const [newItemText, setNewItemText] = useState("");
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const updateGroceriesState = (
    updater: (prev: GroceriesState) => GroceriesState,
  ) => {
    setGroceriesState((prev) => {
      const next = updater(prev);
      return saveGroceriesState(next);
    });
  };

  if ((!settings || !plan) && groceriesState.carriedOverMissing.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm">
        <span className="inline-block rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
          Groceries
        </span>
        <h1 className="mt-3 text-xl font-bold tracking-tight text-slate-100">
          Your shopping list starts with a weekly plan
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
          Set up your lunch preferences first and we will sort every ingredient
          into Fridge &amp; Pantry with Singapore prices.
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

  const recipeById = new Map<string, Recipe>(
    allRecipes.map((recipe) => [recipe.id, recipe]),
  );
  const plannedRecipes = (plan?.recipeIds ?? [])
    .map((id) => recipeById.get(id))
    .filter((recipe): recipe is Recipe => Boolean(recipe));

  const items = mergeIngredients(
    plannedRecipes,
    groceriesState.carriedOverMissing,
  );

  const ownedSet = new Set(groceriesState.checkedOwned);
  const shoppingListItems = items.filter((item) => !ownedSet.has(item.key));
  const toBuyCount = shoppingListItems.length;
  const hasAnyOwned = groceriesState.checkedOwned.length > 0;

  const spendEstimate = estimateGroceriesSpendSgd(
    items,
    groceriesState.checkedOwned,
  );

  const handleToggleOwned = (key: string) => {
    updateGroceriesState((prev) => {
      const exists = prev.checkedOwned.includes(key);
      return {
        ...prev,
        checkedOwned: exists
          ? prev.checkedOwned.filter((itemKey) => itemKey !== key)
          : [...prev.checkedOwned, key],
        checkedInCart: prev.checkedInCart.filter((itemKey) => itemKey !== key),
      };
    });
  };

  const handleMarkAllHave = () => {
    const allKeys = items.map((item) => item.key);
    updateGroceriesState((prev) => ({
      ...prev,
      checkedOwned: allKeys,
      checkedInCart: [],
    }));
  };

  const handleResetAllToBuy = () => {
    updateGroceriesState((prev) => ({
      ...prev,
      checkedOwned: [],
      checkedInCart: [],
    }));
  };

  const handleAddItem = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = newItemText.trim();
    if (!cleaned) return;

    const normalized = cleaned.toLowerCase();
    updateGroceriesState((prev) => {
      const alreadyExists = prev.carriedOverMissing.some(
        (entry) => entry.trim().toLowerCase() === normalized,
      );
      if (alreadyExists) return prev;
      return {
        ...prev,
        carriedOverMissing: [...prev.carriedOverMissing, cleaned],
      };
    });
    setNewItemText("");
  };

  const handleRemoveCarriedOver = (item: GroceryItem) => {
    const normalizedName = item.name.trim().toLowerCase();
    updateGroceriesState((prev) => ({
      checkedOwned: prev.checkedOwned.filter((key) => key !== item.key),
      checkedInCart: prev.checkedInCart.filter((key) => key !== item.key),
      carriedOverMissing: prev.carriedOverMissing.filter(
        (entry) => entry.trim().toLowerCase() !== normalizedName,
      ),
    }));
  };

  const handleToggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const shoppingListText = formatShoppingListText(
    shoppingListItems,
    spendEstimate.totalSgd,
    spendEstimate.matchedCount,
  );
  const whatsAppHref = buildWhatsAppShareUrl(shoppingListText);

  const flashExportStatus = (msg: string) => {
    setExportStatus(msg);
    window.setTimeout(() => {
      setExportStatus((cur) => (cur === msg ? null : cur));
    }, 2400);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shoppingListText);
      flashExportStatus("Copied text ✓");
    } catch {
      const blob = new Blob([shoppingListText], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "elunch-shopping-list.txt";
      a.click();
      URL.revokeObjectURL(url);
      flashExportStatus("Saved .txt ✓");
    }
  };

  const handleSaveImage = async () => {
    try {
      const blob = await renderShoppingListPng(
        shoppingListItems,
        spendEstimate.totalSgd,
        spendEstimate.matchedCount,
      );
      const file = new File([blob], "elunch-shopping-list.png", {
        type: "image/png",
      });
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            title: "E-lunch Musk Shopping List",
            files: [file],
          });
          flashExportStatus("Shared PNG ✓");
          return;
        } catch {
          // User cancelled share or fallback to download
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "elunch-shopping-list.png";
      a.click();
      URL.revokeObjectURL(url);
      flashExportStatus("Saved PNG ✓");
    } catch {
      flashExportStatus("Export failed");
    }
  };

  const groupedByZone = KITCHEN_ZONES.map((zone) => {
    const zoneItems = items.filter(
      (item) => categoryToZone(item.category) === zone,
    );
    const toBuyInZone = zoneItems.filter((item) => !ownedSet.has(item.key));
    const haveInZone = zoneItems.filter((item) => ownedSet.has(item.key));

    return {
      zone,
      items: [...toBuyInZone, ...haveInZone],
      toBuyCount: toBuyInZone.length,
    };
  }).filter((group) => group.items.length > 0);

  return (
    <div className="space-y-4">
      {/* Header & Summary Bar */}
      <section className="card-surface rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-100">
              Kitchen Check &amp; Groceries
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              {plannedRecipes.length > 0
                ? `${plannedRecipes.length} planned ${
                    plannedRecipes.length === 1 ? "dish" : "dishes"
                  } · toggle Have / Buy`
                : "Toggle Have / Buy"}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to="/plan"
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60"
            >
              Plan
            </Link>
            {hasAnyOwned ? (
              <button
                type="button"
                onClick={handleResetAllToBuy}
                className="rounded-xl border border-slate-700/80 bg-slate-950/60 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a
            href="#shopping-list"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 tabular-nums transition hover:bg-emerald-500/25"
          >
            {toBuyCount} to buy ↓
          </a>

          {spendEstimate.matchedCount > 0 ? (
            <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-950/70 px-3 py-1 text-xs font-semibold text-slate-200 tabular-nums">
              Est. {formatSgd(spendEstimate.totalSgd)}
            </span>
          ) : null}
        </div>
      </section>

      {/* Quick "+ Add item" bar */}
      <form
        onSubmit={handleAddItem}
        className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-2 shadow-sm"
      >
        <input
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add missing item (e.g. scallions, oats)..."
          aria-label="Add missing grocery item"
          className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:border-emerald-500/70 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!newItemText.trim()}
          aria-label="Add item"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-lg font-bold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          +
        </button>
      </form>

      {/* List Mode | 3D Mode Segmented Toggle */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Kitchen Check
        </span>
        <div
          role="tablist"
          aria-label="Kitchen view mode"
          className="inline-flex items-center rounded-xl border border-slate-800 bg-slate-900/90 p-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "list"}
            onClick={() => setViewMode("list")}
            className={
              viewMode === "list"
                ? "rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-white shadow-xs transition"
                : "rounded-lg px-3 py-1 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-slate-100"
            }
          >
            List Mode
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "3d"}
            onClick={() => setViewMode("3d")}
            className={
              viewMode === "3d"
                ? "rounded-lg bg-emerald-500 px-3 py-1 text-xs font-bold text-white shadow-xs transition"
                : "rounded-lg px-3 py-1 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-slate-100"
            }
          >
            3D Mode
          </button>
        </div>
      </div>

      {/* Kitchen Check: 3D Mode or Fridge & Pantry List */}
      {viewMode === "3d" ? (
        <Suspense
          fallback={
            <section
              aria-label="Loading 3D kitchen"
              className="card-surface flex h-[430px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center"
            >
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />
              <p className="text-sm font-semibold text-slate-200">
                Opening 3D Fridge &amp; Pantry…
              </p>
              <p className="text-xs text-slate-400">
                Arranging your ingredients on the shelves
              </p>
            </section>
          }
        >
          <Kitchen3DView
            items={items}
            ownedKeys={groceriesState.checkedOwned}
            onToggleOwned={handleToggleOwned}
            onMarkAllHave={handleMarkAllHave}
            onResetAllBuy={handleResetAllToBuy}
            onFallbackToList={() => setViewMode("list")}
          />
        </Suspense>
      ) : groupedByZone.length === 0 ? (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-center">
          <p className="text-sm font-medium text-slate-300">
            No ingredients on your list yet.
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {groupedByZone.map(({ zone, items: zoneItems, toBuyCount: zoneBuyCount }) => {
            const meta = ZONE_META[zone];
            return (
              <section key={zone} aria-label={`${meta.label} check`}>
                <div className="mb-2 flex items-center justify-between px-1">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-slate-100">
                    <span aria-hidden="true">{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </h2>
                  <span className="text-xs font-semibold text-slate-400 tabular-nums">
                    {zoneBuyCount > 0 ? `${zoneBuyCount} to buy` : "All set"}
                  </span>
                </div>

                <ul className="space-y-2">
                  {zoneItems.map((item) => (
                    <KitchenCheckRow
                      key={item.key}
                      item={item}
                      isOwned={ownedSet.has(item.key)}
                      onToggleOwned={() => handleToggleOwned(item.key)}
                      onRemoveCarriedOver={() => handleRemoveCarriedOver(item)}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {/* Skeuomorphic Pen-and-Paper Notepad Shopping List */}
      <section
        id="shopping-list"
        aria-label="Shopping list notepad"
        className="relative overflow-hidden rounded-2xl border border-[#d6c9a5] bg-[#fffdf2] text-[#1e293b] shadow-xl"
      >
        {/* Top dark kraft binding + spiral rings */}
        <div className="relative h-7 bg-gradient-to-b from-[#3a2d21] to-[#241b13]">
          <div className="mx-auto flex h-full max-w-md items-end justify-between px-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className="relative top-1.5 flex flex-col items-center"
              >
                <span className="h-3.5 w-1 rounded-full bg-gradient-to-b from-[#cbd5e1] to-[#64748b] shadow-sm" />
                <span className="-mt-1 h-2.5 w-2.5 rounded-full border border-[#c4b795] bg-[#e6dcc0]" />
              </span>
            ))}
          </div>
        </div>

        {/* Paper body with classic red left margin line */}
        <div className="relative pl-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-9 top-0 w-[1.5px] bg-[#f2a0a0]"
          />

          {/* Notepad Header */}
          <div className="flex items-baseline justify-between gap-2 border-b border-[#cde0f5] px-4 pb-2.5 pt-4">
            <h2
              className="text-xl font-bold tracking-tight text-[#1e293b]"
              style={{
                fontFamily:
                  '"Bradley Hand", "Segoe Print", "Chalkboard SE", Georgia, serif',
              }}
            >
              Shopping List
            </h2>
            <div className="flex items-center gap-1.5 text-xs font-semibold tabular-nums">
              <span className="text-[#047857]">{toBuyCount} items</span>
              {spendEstimate.matchedCount > 0 && toBuyCount > 0 ? (
                <span className="text-[#64748b]">
                  · {formatSgd(spendEstimate.totalSgd)}
                </span>
              ) : null}
            </div>
          </div>

          {/* Ruled Shopping Items */}
          {shoppingListItems.length === 0 ? (
            <p
              className="border-b border-[#cde0f5] px-4 py-6 text-center text-sm font-semibold text-[#047857]"
              style={{
                fontFamily:
                  '"Bradley Hand", "Segoe Print", "Chalkboard SE", Georgia, serif',
              }}
            >
              Nothing to buy — your fridge and pantry are stocked!
            </p>
          ) : (
            <ul>
              {shoppingListItems.map((item) => (
                <ShoppingListRow
                  key={item.key}
                  item={item}
                  isExpanded={Boolean(expandedKeys[item.key])}
                  onToggleExpand={() => handleToggleExpand(item.key)}
                  onMarkHave={() => handleToggleOwned(item.key)}
                />
              ))}
            </ul>
          )}

          {/* Export & Share Bar */}
          {shoppingListItems.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#cde0f5] bg-[#faf4dc]/70 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-3 py-1.5 text-xs font-bold text-[#052e16] shadow-sm transition hover:bg-[#20bd5a]"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5 fill-current"
                  >
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.24-6.2-3.51-8.4Zm-8.45 18.34h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.72.98.99-3.62-.24-.37a9.9 9.9 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.9a9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.45 9.85-9.91 9.85Zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                  </svg>
                  <span>WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => void handleCopyText()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#c8bda2] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1c1917] shadow-xs transition hover:border-[#2d6a4f] hover:bg-[#f5efe0] hover:text-[#1b4332]"
                >
                  Copy Text
                </button>

                <button
                  type="button"
                  onClick={() => void handleSaveImage()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#c8bda2] bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#1c1917] shadow-xs transition hover:border-[#2d6a4f] hover:bg-[#f5efe0] hover:text-[#1b4332]"
                >
                  Save Image
                </button>
              </div>

              {exportStatus ? (
                <span className="text-xs font-bold text-[#047857]">
                  {exportStatus}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
