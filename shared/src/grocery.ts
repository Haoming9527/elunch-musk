import {
  GROCERY_CATEGORIES,
  type CookLog,
  type GroceryCategory,
  type GroceryItem,
  type Macros,
  type Recipe,
  type UserSettings,
  type WeeklyPlan,
} from "./schemas.js";
import { getCatalogCategory, matchGroceryCatalog } from "./foodCatalog.js";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const EXCLUSION_ALIASES: Record<string, string> = {
  nut: "nuts",
  peanut: "nuts",
  peanuts: "nuts",
  egg: "eggs",
  fish: "seafood",
};

const EXCLUSION_KEYWORDS: Record<string, string[]> = {
  vegetarian: [
    "meat",
    "pork",
    "chicken",
    "beef",
    "lamb",
    "turkey",
    "bacon",
    "ham",
    "poultry",
    "seafood",
    "fish",
    "shrimp",
    "salmon",
    "tuna",
    "shellfish",
    "prawn",
    "crab",
    "lobster",
  ],
  vegan: [
    "meat",
    "pork",
    "chicken",
    "beef",
    "lamb",
    "turkey",
    "bacon",
    "ham",
    "poultry",
    "seafood",
    "fish",
    "shrimp",
    "salmon",
    "tuna",
    "shellfish",
    "prawn",
    "crab",
    "lobster",
    "dairy",
    "milk",
    "cheese",
    "feta",
    "butter",
    "cream",
    "yogurt",
    "parmesan",
    "egg",
    "eggs",
    "honey",
  ],
  dairy: [
    "dairy",
    "milk",
    "cheese",
    "feta",
    "butter",
    "cream",
    "yogurt",
    "parmesan",
    "cheddar",
    "mozzarella",
    "ghee",
    "whey",
  ],
  gluten: [
    "gluten",
    "wheat",
    "pasta",
    "spaghetti",
    "bread",
    "flour",
    "barley",
    "rye",
    "couscous",
    "udon",
    "ramen",
    "tortilla",
  ],
  nuts: [
    "nuts",
    "nut",
    "peanut",
    "peanuts",
    "almond",
    "almonds",
    "walnut",
    "walnuts",
    "cashew",
    "cashews",
    "pecan",
    "pecans",
    "pistachio",
    "hazelnut",
    "macadamia",
  ],
  seafood: [
    "seafood",
    "fish",
    "salmon",
    "tuna",
    "cod",
    "shrimp",
    "prawn",
    "shellfish",
    "crab",
    "lobster",
    "clam",
    "mussel",
    "oyster",
    "squid",
    "anchovy",
  ],
  shellfish: [
    "shellfish",
    "shrimp",
    "prawn",
    "crab",
    "lobster",
    "clam",
    "mussel",
    "oyster",
    "scallop",
  ],
  pork: ["pork", "bacon", "ham", "prosciutto", "pancetta", "chorizo", "sausage"],
  eggs: ["egg", "eggs", "mayonnaise"],
  soy: ["soy", "tofu", "edamame", "tempeh", "miso", "tamari"],
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const NON_DAIRY_PHRASES = [
  "peanut butter",
  "almond butter",
  "cashew butter",
  "sunflower seed butter",
  "nut butter",
  "seed butter",
  "coconut milk",
  "almond milk",
  "oat milk",
  "soy milk",
  "rice milk",
];

function stripNonDairyPhrases(text: string): string {
  let result = text;
  for (const phrase of NON_DAIRY_PHRASES) {
    result = result.replace(new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "gi"), "");
  }
  return result;
}

function normalizeExclusion(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/[-\s]+free$/, "");
  return EXCLUSION_ALIASES[cleaned] ?? cleaned;
}

function textContainsKeyword(text: string, keyword: string): boolean {
  const pattern = new RegExp(`\\b${escapeRegExp(keyword)}\\b`, "i");
  return pattern.test(text);
}

/**
 * Returns the Monday 00:00 UTC date string (YYYY-MM-DD) for the week containing `nowIso`.
 */
export function getWeekStartIso(nowIso?: string): string {
  const date = nowIso ? new Date(nowIso) : new Date();
  const utcDay = date.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const diffToMonday = utcDay === 0 ? -6 : 1 - utcDay;
  const monday = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + diffToMonday),
  );
  return monday.toISOString().slice(0, 10);
}

/**
 * Returns true if `recipe` violates any of the provided dietary `exclusions`
 * (meaning it should be filtered out).
 */
export function matchesDietaryExclusions(recipe: Recipe, exclusions: string[]): boolean {
  if (exclusions.length === 0) return false;

  const positiveTags = recipe.tags
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0 && !t.endsWith("-free"));
  const titleLower = recipe.title.toLowerCase();
  const ingredientNames = recipe.ingredients.map((i) => i.name.trim().toLowerCase());

  for (const rawExclusion of exclusions) {
    const normalized = normalizeExclusion(rawExclusion);
    if (!normalized) continue;

    const keywords = EXCLUSION_KEYWORDS[normalized] ?? [normalized];
    const checkTitle = normalized === "dairy" || normalized === "vegan" ? stripNonDairyPhrases(titleLower) : titleLower;
    const checkIngredients =
      normalized === "dairy" || normalized === "vegan"
        ? ingredientNames.map(stripNonDairyPhrases)
        : ingredientNames;

    for (const kw of keywords) {
      if (positiveTags.some((tag) => tag === kw || textContainsKeyword(tag, kw))) {
        return true;
      }
      if (textContainsKeyword(checkTitle, kw)) {
        return true;
      }
      if (checkIngredients.some((name) => textContainsKeyword(name, kw))) {
        return true;
      }
    }
  }

  return false;
}

function getRecentCookedIds(cookLog: CookLog, nowMs: number): Set<string> {
  const cutoff = nowMs - SEVEN_DAYS_MS;
  const recent = new Set<string>();
  for (const entry of cookLog) {
    const ts = Date.parse(entry.cookedAtIso);
    if (!Number.isNaN(ts) && ts >= cutoff) {
      recent.add(entry.recipeId);
    }
  }
  return recent;
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

export function generateWeeklyPlan(
  recipes: Recipe[],
  settings: UserSettings,
  cookLog: CookLog,
  nowIso?: string,
): WeeklyPlan {
  const nowDate = nowIso ? new Date(nowIso) : new Date();
  const nowMs = nowDate.getTime();
  const weekStartIso = getWeekStartIso(nowDate.toISOString());

  const seenIds = new Set<string>();
  const eligible: Recipe[] = [];
  for (const recipe of recipes) {
    if (seenIds.has(recipe.id)) continue;
    if (matchesDietaryExclusions(recipe, settings.dietaryExclusions)) continue;
    seenIds.add(recipe.id);
    eligible.push(recipe);
  }

  const recentIds = getRecentCookedIds(cookLog, nowMs);
  const allCookedIds = new Set(cookLog.map((entry) => entry.recipeId));

  const fresh = shuffle(eligible.filter((r) => !recentIds.has(r.id)));
  const recentlyCooked = shuffle(eligible.filter((r) => recentIds.has(r.id)));
  const pool = [...fresh, ...recentlyCooked];

  const targetCount = Math.min(settings.mealsPerWeek, pool.length);
  const selected = pool.slice(0, targetCount);

  let newDish = selected.find((r) => !allCookedIds.has(r.id));
  if (!newDish && selected.length > 0) {
    const unusedNeverCooked = pool.slice(targetCount).find((r) => !allCookedIds.has(r.id));
    if (unusedNeverCooked) {
      selected[selected.length - 1] = unusedNeverCooked;
      newDish = unusedNeverCooked;
    } else {
      newDish = selected[selected.length - 1];
    }
  }

  return {
    weekStartIso,
    recipeIds: selected.map((r) => r.id),
    newDishId: newDish ? newDish.id : null,
    newDishKept: false,
    customRecipes: [],
  };
}

export function swapNewDish(
  plan: WeeklyPlan,
  recipes: Recipe[],
  settings: UserSettings,
  cookLog: CookLog,
  nowIso?: string,
): WeeklyPlan {
  const nowMs = nowIso ? Date.parse(nowIso) : Date.now();
  const excludedIds = new Set<string>(plan.recipeIds);
  if (plan.newDishId) {
    excludedIds.add(plan.newDishId);
  }

  const candidates = recipes.filter(
    (r) => !excludedIds.has(r.id) && !matchesDietaryExclusions(r, settings.dietaryExclusions),
  );

  if (candidates.length === 0) {
    return plan;
  }

  const allCookedIds = new Set(cookLog.map((entry) => entry.recipeId));
  const recentIds = getRecentCookedIds(cookLog, nowMs);

  const replacement =
    candidates.find((r) => !allCookedIds.has(r.id)) ??
    candidates.find((r) => !recentIds.has(r.id)) ??
    candidates[0];

  if (!replacement) {
    return plan;
  }

  const hasCurrentNewDish = plan.newDishId !== null && plan.recipeIds.includes(plan.newDishId);
  const nextRecipeIds = hasCurrentNewDish
    ? plan.recipeIds.map((id) => (id === plan.newDishId ? replacement.id : id))
    : [...plan.recipeIds, replacement.id];

  return {
    ...plan,
    recipeIds: nextRecipeIds,
    newDishId: replacement.id,
    newDishKept: false,
  };
}

/**
 * Returns carousel options for replacing `targetRecipeId`:
 * the current recipe first, followed by all eligible recipes not used in other slots.
 */
export function getSwapCandidates(
  plan: WeeklyPlan,
  recipes: Recipe[],
  settings: UserSettings,
  targetRecipeId: string,
): Recipe[] {
  const otherSlotIds = new Set(plan.recipeIds.filter((id) => id !== targetRecipeId));
  const current = recipes.find((r) => r.id === targetRecipeId);
  const alternatives = recipes.filter(
    (r) =>
      r.id !== targetRecipeId &&
      !otherSlotIds.has(r.id) &&
      !matchesDietaryExclusions(r, settings.dietaryExclusions),
  );
  return current ? [current, ...alternatives] : alternatives;
}

/**
 * Swaps any dish in `plan.recipeIds` with `replacementRecipeId`.
 * Updates `newDishId` if the swapped dish was the highlighted New Dish.
 */
export function replaceMealInPlan(
  plan: WeeklyPlan,
  targetRecipeId: string,
  replacementRecipeId: string,
): WeeklyPlan {
  if (targetRecipeId === replacementRecipeId) return plan;
  if (plan.recipeIds.includes(replacementRecipeId)) return plan;

  const nextRecipeIds = plan.recipeIds.map((id) =>
    id === targetRecipeId ? replacementRecipeId : id,
  );
  const isNewDish = plan.newDishId === targetRecipeId;

  return {
    ...plan,
    recipeIds: nextRecipeIds,
    newDishId: isNewDish ? replacementRecipeId : plan.newDishId,
    newDishKept: isNewDish ? false : plan.newDishKept,
  };
}

export function summarizeCookLogMacros(
  cookLog: CookLog,
  nowIso?: string,
): { today: Macros; week: Macros; todayCount: number; weekCount: number } {
  const nowDate = nowIso ? new Date(nowIso) : new Date();
  const todayIso = nowDate.toISOString().slice(0, 10);
  const weekStartIso = getWeekStartIso(nowDate.toISOString());
  const weekStartMs = Date.parse(`${weekStartIso}T00:00:00.000Z`);
  const weekEndMs = weekStartMs + SEVEN_DAYS_MS;

  const today: Macros = { carbsGrams: 0, fatsGrams: 0, proteinGrams: 0 };
  const week: Macros = { carbsGrams: 0, fatsGrams: 0, proteinGrams: 0 };
  let todayCount = 0;
  let weekCount = 0;

  for (const entry of cookLog) {
    const ts = Date.parse(entry.cookedAtIso);
    if (Number.isNaN(ts)) continue;

    const entryDateIso = new Date(ts).toISOString().slice(0, 10);
    if (entryDateIso === todayIso) {
      today.carbsGrams += entry.macros.carbsGrams;
      today.fatsGrams += entry.macros.fatsGrams;
      today.proteinGrams += entry.macros.proteinGrams;
      todayCount += 1;
    }

    if (ts >= weekStartMs && ts < weekEndMs) {
      week.carbsGrams += entry.macros.carbsGrams;
      week.fatsGrams += entry.macros.fatsGrams;
      week.proteinGrams += entry.macros.proteinGrams;
      weekCount += 1;
    }
  }

  return { today, week, todayCount, weekCount };
}

const CATEGORY_ORDER: Record<GroceryCategory, number> = GROCERY_CATEGORIES.reduce(
  (acc, category, idx) => {
    acc[category] = idx;
    return acc;
  },
  {} as Record<GroceryCategory, number>,
);

function roundMax2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function mergeIngredients(
  recipes: Recipe[],
  carriedOverMissing: string[] = [],
): GroceryItem[] {
  const mergedMap = new Map<
    string,
    {
      key: string;
      name: string;
      quantity: number;
      unit: string;
      category: GroceryCategory;
      recipeTitles: Set<string>;
    }
  >();
  const mergedNames = new Set<string>();

  for (const recipe of recipes) {
    for (const ing of recipe.ingredients) {
      const normalizedName = ing.name.trim().toLowerCase();
      const normalizedUnit = ing.unit.trim().toLowerCase();
      if (!normalizedName) continue;

      const key = `${normalizedName}::${normalizedUnit}`;
      mergedNames.add(normalizedName);

      const existing = mergedMap.get(key);
      if (existing) {
        existing.quantity = roundMax2(existing.quantity + ing.quantity);
        existing.recipeTitles.add(recipe.title);
      } else {
        mergedMap.set(key, {
          key,
          name: normalizedName,
          quantity: roundMax2(ing.quantity),
          unit: normalizedUnit,
          category: ing.category,
          recipeTitles: new Set([recipe.title]),
        });
      }
    }
  }

  const items: GroceryItem[] = [];

  for (const entry of mergedMap.values()) {
    const catalogMatch = matchGroceryCatalog(entry.name);
    items.push({
      key: entry.key,
      name: entry.name,
      quantity: entry.quantity,
      unit: entry.unit,
      category: entry.category,
      recipeTitles: Array.from(entry.recipeTitles),
      isCarriedOver: false,
      ...(catalogMatch ? { catalogMatch } : {}),
    });
  }

  const seenMissing = new Set<string>();
  for (const rawMissing of carriedOverMissing) {
    const normalizedName = rawMissing.trim().toLowerCase();
    if (!normalizedName) continue;
    if (seenMissing.has(normalizedName)) continue;
    seenMissing.add(normalizedName);
    if (mergedNames.has(normalizedName)) continue;

    const catalogMatch = matchGroceryCatalog(normalizedName);
    const category = getCatalogCategory(normalizedName) ?? "Pantry";
    items.push({
      key: `missing::${normalizedName}`,
      name: normalizedName,
      quantity: null,
      unit: "",
      category,
      recipeTitles: [],
      isCarriedOver: true,
      ...(catalogMatch ? { catalogMatch } : {}),
    });
  }

  items.sort((a, b) => {
    const catDiff = CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category];
    if (catDiff !== 0) return catDiff;
    const carriedDiff = (a.isCarriedOver ? 0 : 1) - (b.isCarriedOver ? 0 : 1);
    if (carriedDiff !== 0) return carriedDiff;
    const nameDiff = a.name.localeCompare(b.name);
    if (nameDiff !== 0) return nameDiff;
    return a.unit.localeCompare(b.unit);
  });

  return items;
}

export function estimateGroceriesSpendSgd(
  items: GroceryItem[],
  checkedOwned: string[],
): { totalSgd: number; matchedCount: number } {
  const ownedSet = new Set(checkedOwned);
  let sum = 0;
  let matchedCount = 0;

  for (const item of items) {
    if (ownedSet.has(item.key)) continue;
    const price = item.catalogMatch?.bestPriceSgd;
    if (typeof price === "number" && Number.isFinite(price)) {
      sum += price;
      matchedCount += 1;
    }
  }

  return {
    totalSgd: roundMax2(sum),
    matchedCount,
  };
}
