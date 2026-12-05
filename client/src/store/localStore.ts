import {
  CookLogSchema,
  GroceriesStateSchema,
  STARTER_RECIPES,
  UserSettingsSchema,
  WeeklyPlanSchema,
  type CookLog,
  type GroceriesState,
  type Recipe,
  type UserSettings,
  type WeeklyPlan,
} from "@elunch/shared";
import type { z } from "zod";

export const STORAGE_KEYS = {
  settings: "elunch_v1_settings",
  plan: "elunch_v1_plan",
  groceries: "elunch_v1_groceries",
  cookLog: "elunch_v1_cooklog",
} as const;

const DEFAULT_GROCERIES_STATE: GroceriesState = {
  checkedOwned: [],
  checkedInCart: [],
  carriedOverMissing: [],
};

function readStorage<T>(key: string, schema: z.ZodType<T, z.ZodTypeDef, unknown>): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsedJson: unknown = JSON.parse(raw);
    const result = schema.safeParse(parsedJson);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

function writeStorage<T>(key: string, value: T): T {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota/private-mode storage errors in prototype mode
    }
  }
  return value;
}

export function getSettings(): UserSettings | null {
  return readStorage(STORAGE_KEYS.settings, UserSettingsSchema);
}

export function saveSettings(settings: UserSettings): UserSettings {
  const validated = UserSettingsSchema.parse(settings);
  return writeStorage(STORAGE_KEYS.settings, validated);
}

export function getPlan(): WeeklyPlan | null {
  return readStorage(STORAGE_KEYS.plan, WeeklyPlanSchema);
}

export function savePlan(plan: WeeklyPlan): WeeklyPlan {
  const validated = WeeklyPlanSchema.parse(plan);
  return writeStorage(STORAGE_KEYS.plan, validated);
}

export function getGroceriesState(): GroceriesState {
  return (
    readStorage(STORAGE_KEYS.groceries, GroceriesStateSchema) ?? {
      ...DEFAULT_GROCERIES_STATE,
      checkedOwned: [],
      checkedInCart: [],
      carriedOverMissing: [],
    }
  );
}

export function saveGroceriesState(state: GroceriesState): GroceriesState {
  const validated = GroceriesStateSchema.parse(state);
  return writeStorage(STORAGE_KEYS.groceries, validated);
}

export function getCookLog(): CookLog {
  return readStorage(STORAGE_KEYS.cookLog, CookLogSchema) ?? [];
}

export function saveCookLog(log: CookLog): CookLog {
  const validated = CookLogSchema.parse(log);
  return writeStorage(STORAGE_KEYS.cookLog, validated);
}

export function getAllRecipes(plan?: WeeklyPlan | null): Recipe[] {
  const custom = plan?.customRecipes ?? [];
  if (custom.length === 0) return STARTER_RECIPES;

  const byId = new Map<string, Recipe>();
  for (const recipe of STARTER_RECIPES) {
    byId.set(recipe.id, recipe);
  }
  for (const recipe of custom) {
    byId.set(recipe.id, recipe);
  }
  return Array.from(byId.values());
}
