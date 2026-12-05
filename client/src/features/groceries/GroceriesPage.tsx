import {
  GROCERY_CATEGORIES,
  estimateGroceriesSpendSgd,
  mergeIngredients,
  type GroceriesState,
  type GroceryCategory,
  type GroceryItem,
  type Recipe,
  type VendorOffer,
} from "@elunch/shared";
import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import {
  getAllRecipes,
  getGroceriesState,
  getPlan,
  getSettings,
  saveGroceriesState,
} from "../../store/localStore";

const AISLE_META: Record<GroceryCategory, { emoji: string; label: string }> = {
  Produce: { emoji: "🥬", label: "Produce" },
  Protein: { emoji: "🥩", label: "Protein" },
  Dairy: { emoji: "🧀", label: "Dairy" },
  Pantry: { emoji: "🫙", label: "Pantry" },
};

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

function VendorOffersDrawer({
  offers,
  bestVendorLabel,
}: {
  offers: VendorOffer[];
  bestVendorLabel: string | null;
}) {
  return (
    <div className="mt-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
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
                    ? "flex items-center justify-between gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-2 transition hover:border-emerald-400/70"
                    : "flex items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-slate-900/70 px-2.5 py-2 transition hover:border-slate-700"
                }
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-white">
                      {offer.vendorLabel}
                    </span>
                    {isBest ? (
                      <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Best
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {listing
                      ? listing.title
                      : `Search ${offer.vendorLabel} ↗`}
                  </p>
                  {listing && (listing.weight || listing.pricePer100gSgd != null) ? (
                    <p className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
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
                          ? "text-xs font-bold text-emerald-300 tabular-nums"
                          : "text-xs font-semibold text-slate-200 tabular-nums"
                      }
                    >
                      {formatSgd(listing.priceSgd)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-sky-300">
                      Search
                    </span>
                  )}
                  <span aria-hidden="true" className="text-xs text-slate-400">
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

function GroceryItemRow({
  item,
  isOwned,
  isInCart,
  isExpanded,
  onToggleOwned,
  onToggleInCart,
  onToggleExpand,
  onRemoveCarriedOver,
}: {
  item: GroceryItem;
  isOwned: boolean;
  isInCart: boolean;
  isExpanded: boolean;
  onToggleOwned: () => void;
  onToggleInCart: () => void;
  onToggleExpand: () => void;
  onRemoveCarriedOver: () => void;
}) {
  const qtyText = formatQuantity(item.quantity, item.unit);
  const catalogMatch = item.catalogMatch;
  const hasPrice = catalogMatch?.bestPriceSgd != null;

  return (
    <li
      className={
        isOwned
          ? "rounded-xl border border-slate-800/60 bg-slate-950/40 px-3 py-2.5 opacity-65 transition"
          : isInCart
            ? "rounded-xl border border-sky-300/35 bg-slate-900/90 px-3 py-2.5 transition"
            : "rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2.5 transition"
      }
    >
      <div className="flex items-start gap-2.5">
        {/* Tap checkbox + name to toggle Already Have */}
        <button
          type="button"
          onClick={onToggleOwned}
          aria-pressed={isOwned}
          className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
        >
          <span
            aria-hidden="true"
            className={
              isOwned
                ? "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-emerald-400 bg-emerald-500 text-xs font-bold text-slate-950"
                : isInCart
                  ? "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-sky-300 bg-sky-300/20 text-xs font-bold text-sky-300"
                  : "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-slate-950/70"
            }
          >
            {isOwned ? "✓" : isInCart ? "•" : ""}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span
                className={
                  isOwned
                    ? "text-sm font-medium text-slate-400 line-through"
                    : "text-sm font-semibold text-white"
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
        </button>

        {/* Action pills */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleOwned}
            aria-pressed={isOwned}
            className={
              isOwned
                ? "rounded-lg border border-emerald-500/50 bg-emerald-500/20 px-2 py-1 text-[11px] font-semibold text-emerald-300 transition"
                : "rounded-lg border border-slate-700 bg-slate-800/70 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
            }
          >
            Have
          </button>

          <button
            type="button"
            onClick={onToggleInCart}
            aria-pressed={isInCart}
            className={
              isInCart
                ? "rounded-lg border border-sky-300/60 bg-sky-300/20 px-2 py-1 text-[11px] font-semibold text-sky-300 transition"
                : "rounded-lg border border-slate-700 bg-slate-800/70 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-sky-300/50 hover:text-sky-300"
            }
          >
            Cart
          </button>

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
      </div>

      {/* Clickable SG Price Pill */}
      {hasPrice && catalogMatch ? (
        <div className="mt-2 pl-7">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1 rounded-full border border-slate-700/90 bg-slate-950/70 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300 tabular-nums transition hover:border-emerald-500/60"
          >
            <span>
              ~{formatSgd(catalogMatch.bestPriceSgd!)}
              {catalogMatch.bestVendorLabel
                ? ` · ${catalogMatch.bestVendorLabel}`
                : ""}
            </span>
            <span aria-hidden="true" className="text-[10px] text-slate-400">
              {isExpanded ? "▴" : "▾"}
            </span>
          </button>
        </div>
      ) : null}

      {/* Expandable 4-Vendor SG Drawer */}
      {isExpanded && catalogMatch && catalogMatch.vendorOffers.length > 0 ? (
        <VendorOffersDrawer
          offers={catalogMatch.vendorOffers}
          bestVendorLabel={catalogMatch.bestVendorLabel}
        />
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
  const [newItemText, setNewItemText] = useState("");
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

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
        <h1 className="mt-3 text-xl font-bold tracking-tight text-white">
          Your shopping list starts with a weekly plan
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
          Set up your lunch preferences first and we will merge every ingredient
          by aisle with Singapore grocery price estimates.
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
  const inCartSet = new Set(groceriesState.checkedInCart);

  const leftToBuyCount = items.filter(
    (item) => !ownedSet.has(item.key) && !inCartSet.has(item.key),
  ).length;

  const hasAnyChecked =
    groceriesState.checkedOwned.length > 0 ||
    groceriesState.checkedInCart.length > 0;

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

  const handleToggleInCart = (key: string) => {
    updateGroceriesState((prev) => {
      const exists = prev.checkedInCart.includes(key);
      return {
        ...prev,
        checkedInCart: exists
          ? prev.checkedInCart.filter((itemKey) => itemKey !== key)
          : [...prev.checkedInCart, key],
        checkedOwned: prev.checkedOwned.filter((itemKey) => itemKey !== key),
      };
    });
  };

  const handleClearChecks = () => {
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

  const groupedByAisle = GROCERY_CATEGORIES.map((category) => {
    const categoryItems = items.filter((item) => item.category === category);
    const activeItems = categoryItems.filter((item) => !ownedSet.has(item.key));
    const ownedItems = categoryItems.filter((item) => ownedSet.has(item.key));
    const sortedItems = [...activeItems, ...ownedItems];
    const remainingInAisle = categoryItems.filter(
      (item) => !ownedSet.has(item.key) && !inCartSet.has(item.key),
    ).length;

    return {
      category,
      items: sortedItems,
      remainingInAisle,
    };
  }).filter((group) => group.items.length > 0);

  return (
    <div className="space-y-4">
      {/* Header & Summary Bar */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Groceries
            </h1>
            <p className="mt-0.5 text-xs text-slate-400">
              {plannedRecipes.length > 0
                ? `Auto-merged from ${plannedRecipes.length} planned ${
                    plannedRecipes.length === 1 ? "dish" : "dishes"
                  }`
                : "Custom shopping items"}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to="/plan"
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60"
            >
              Plan
            </Link>
            {hasAnyChecked ? (
              <button
                type="button"
                onClick={handleClearChecks}
                className="rounded-xl border border-slate-700/80 bg-slate-950/60 px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
              >
                Clear checks
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 tabular-nums">
            {leftToBuyCount} left to buy
          </span>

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
          className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-emerald-500/70 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!newItemText.trim()}
          aria-label="Add item"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-lg font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          +
        </button>
      </form>

      {/* Aisle-Grouped Checklist */}
      {groupedByAisle.length === 0 ? (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-center">
          <p className="text-sm font-medium text-slate-300">
            No ingredients on your list yet.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Add dishes on your weekly plan or type a custom item above.
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {groupedByAisle.map(({ category, items: aisleItems, remainingInAisle }) => {
            const meta = AISLE_META[category];
            return (
              <section key={category} aria-label={`${meta.label} aisle`}>
                <div className="mb-2 flex items-center justify-between px-1">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold tracking-tight text-white">
                    <span aria-hidden="true">{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </h2>
                  <span className="text-xs font-semibold text-slate-400 tabular-nums">
                    {remainingInAisle > 0
                      ? `${remainingInAisle} left`
                      : "All set"}
                  </span>
                </div>

                <ul className="space-y-2">
                  {aisleItems.map((item) => (
                    <GroceryItemRow
                      key={item.key}
                      item={item}
                      isOwned={ownedSet.has(item.key)}
                      isInCart={inCartSet.has(item.key)}
                      isExpanded={Boolean(expandedKeys[item.key])}
                      onToggleOwned={() => handleToggleOwned(item.key)}
                      onToggleInCart={() => handleToggleInCart(item.key)}
                      onToggleExpand={() => handleToggleExpand(item.key)}
                      onRemoveCarriedOver={() => handleRemoveCarriedOver(item)}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
