import { z } from "zod";

export const GROCERY_CATEGORIES = ["Produce", "Protein", "Dairy", "Pantry"] as const;
export type GroceryCategory = (typeof GROCERY_CATEGORIES)[number];

export const IngredientSchema = z.object({
  name: z.string(), // normalized lowercase for merging, e.g. "scallions"
  quantity: z.number().positive(),
  unit: z.string(), // e.g. "g", "tbsp", "stalks", "pcs"
  category: z.enum(GROCERY_CATEGORIES),
  substitutes: z.array(z.string()).default([]),
});

export type Ingredient = z.infer<typeof IngredientSchema>;

export const RecipeStepSchema = z.object({
  index: z.number().int().positive(),
  instruction: z.string(), // atomic, <=25 words, voice-friendly
  timerSeconds: z.number().int().positive().nullable(),
});

export type RecipeStep = z.infer<typeof RecipeStepSchema>;

export const MacrosSchema = z.object({
  carbsGrams: z.number().nonnegative(),
  fatsGrams: z.number().nonnegative(),
  proteinGrams: z.number().nonnegative(),
});

export type Macros = z.infer<typeof MacrosSchema>;

export const RecipeSchema = z.object({
  id: z.string(),
  title: z.string(),
  activeMinutes: z.number().int().max(25),
  servings: z.literal(1),
  macros: MacrosSchema,
  source: z.enum(["curated", "ai"]),
  tags: z.array(z.string()),
  ingredients: z.array(IngredientSchema),
  steps: z.array(RecipeStepSchema),
  imageUrl: z.string().optional(),
});

export type Recipe = z.infer<typeof RecipeSchema>;

export const UserSettingsSchema = z.object({
  shopDay: z.number().int().min(0).max(6), // 0=Sun..6=Sat
  shopTime: z.string(), // "10:00"
  nudgeLeadHours: z.number().default(16), // default: evening before
  mealsPerWeek: z.number().int().min(1).max(14).default(3),
  dietaryExclusions: z.array(z.string()).default([]),
  timezone: z.string(),
  email: z.string().email().optional(),
  pushEnabled: z.boolean().default(false),
});

export type UserSettings = z.infer<typeof UserSettingsSchema>;

export const HealthResponseSchema = z.object({
  ok: z.literal(true),
  ts: z.string(),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const WeeklyPlanSchema = z.object({
  weekStartIso: z.string(),
  recipeIds: z.array(z.string()),
  newDishId: z.string().nullable(),
  newDishKept: z.boolean().default(false),
  customRecipes: z.array(RecipeSchema).default([]),
});

export type WeeklyPlan = z.infer<typeof WeeklyPlanSchema>;

export const GroceriesStateSchema = z.object({
  checkedOwned: z.array(z.string()).default([]),
  checkedInCart: z.array(z.string()).default([]),
  carriedOverMissing: z.array(z.string()).default([]),
});

export type GroceriesState = z.infer<typeof GroceriesStateSchema>;

export const CookLogEntrySchema = z.object({
  recipeId: z.string(),
  title: z.string(),
  cookedAtIso: z.string(),
  macros: MacrosSchema,
  savedTimePulse: z.enum(["yes", "somewhat", "no"]).optional(),
});

export type CookLogEntry = z.infer<typeof CookLogEntrySchema>;

export const CookLogSchema = z.array(CookLogEntrySchema);

export type CookLog = z.infer<typeof CookLogSchema>;

export const VendorListingSchema = z.object({
  title: z.string(),
  url: z.string(),
  priceSgd: z.number().nullable(),
  weight: z.string().nullable(),
  pricePer100gSgd: z.number().nullable(),
});

export type VendorListing = z.infer<typeof VendorListingSchema>;

export const VendorOfferSchema = z.object({
  vendorKey: z.enum(["fairprice", "shopee", "lazada", "redmart"]),
  vendorLabel: z.string(),
  searchUrl: z.string(),
  bestListing: VendorListingSchema.nullable(),
});

export type VendorOffer = z.infer<typeof VendorOfferSchema>;

export const GroceryCatalogMatchSchema = z.object({
  matchedIngredient: z.string(),
  bestPriceSgd: z.number().nullable(),
  bestVendorLabel: z.string().nullable(),
  bestProductTitle: z.string().nullable(),
  bestProductUrl: z.string().nullable(),
  bestWeight: z.string().nullable(),
  pricePer100gSgd: z.number().nullable(),
  vendorOffers: z.array(VendorOfferSchema),
});

export type GroceryCatalogMatch = z.infer<typeof GroceryCatalogMatchSchema>;

export const GroceryItemSchema = z.object({
  key: z.string(),
  name: z.string(),
  quantity: z.number().positive().nullable(),
  unit: z.string(),
  category: z.enum(GROCERY_CATEGORIES),
  recipeTitles: z.array(z.string()),
  isCarriedOver: z.boolean(),
  catalogMatch: GroceryCatalogMatchSchema.optional(),
});

export type GroceryItem = z.infer<typeof GroceryItemSchema>;

export const AiRecipeAnswerSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
});

export type AiRecipeAnswer = z.infer<typeof AiRecipeAnswerSchema>;

export const AiRecipeRequestSchema = z.object({
  answers: z.array(AiRecipeAnswerSchema).max(3).default([]),
  dietaryExclusions: z.array(z.string()).default([]),
  existingTitles: z.array(z.string()).default([]),
});

export type AiRecipeRequest = z.infer<typeof AiRecipeRequestSchema>;

export const AiRecipeQuestionResponseSchema = z.object({
  status: z.literal("question"),
  question: z.string().min(1),
  quickChips: z.array(z.string().min(1)).min(2).max(5),
});

export type AiRecipeQuestionResponse = z.infer<typeof AiRecipeQuestionResponseSchema>;

export const AiRecipeFinalResponseSchema = z.object({
  status: z.literal("recipe"),
  recipe: RecipeSchema,
});

export type AiRecipeFinalResponse = z.infer<typeof AiRecipeFinalResponseSchema>;

export const AiRecipeResponseSchema = z.discriminatedUnion("status", [
  AiRecipeQuestionResponseSchema,
  AiRecipeFinalResponseSchema,
]);

export type AiRecipeResponse = z.infer<typeof AiRecipeResponseSchema>;
