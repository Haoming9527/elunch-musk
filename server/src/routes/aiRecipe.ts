import { Router } from "express";
import { GoogleGenAI, Modality } from "@google/genai";
import {
  AiRecipeRequestSchema,
  AiRecipeResponseSchema,
  GROCERY_CATEGORIES,
  RecipeSchema,
  type AiRecipeRequest,
  type AiRecipeResponse,
  type Recipe,
} from "@elunch/shared";

export const aiRecipeRouter = Router();

const MAX_QUESTIONS = 3;
const MODEL_ID = "gemini-4-hydrogen";

const RECIPE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "id",
    "title",
    "activeMinutes",
    "servings",
    "macros",
    "source",
    "tags",
    "ingredients",
    "steps",
  ],
  properties: {
    id: {
      type: "string",
      description: "Short slug identifier for the recipe.",
    },
    title: {
      type: "string",
      description: "Appetizing, concise title for the 1-serving dish.",
    },
    activeMinutes: {
      type: "integer",
      minimum: 5,
      maximum: 25,
      description: "Total active cooking time in whole minutes (<= 25).",
    },
    servings: {
      type: "integer",
      enum: [1],
      description: "Always 1 serving for a solo cook.",
    },
    macros: {
      type: "object",
      additionalProperties: false,
      required: ["carbsGrams", "fatsGrams", "proteinGrams"],
      properties: {
        carbsGrams: { type: "number", minimum: 0 },
        fatsGrams: { type: "number", minimum: 0 },
        proteinGrams: { type: "number", minimum: 0 },
      },
      description: "Realistic per-serving macronutrients in grams.",
    },
    source: {
      type: "string",
      enum: ["ai"],
    },
    tags: {
      type: "array",
      items: { type: "string" },
      minItems: 1,
      maxItems: 5,
      description: "Short lowercase tags (e.g. 'quick', 'high-protein', 'one-pan').",
    },
    ingredients: {
      type: "array",
      minItems: 3,
      maxItems: 8,
      description: "At most 8 everyday solo-cook ingredients.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "quantity", "unit", "category", "substitutes"],
        properties: {
          name: {
            type: "string",
            description: "Normalized lowercase ingredient name (e.g. 'scallions').",
          },
          quantity: {
            type: "number",
            minimum: 0.1,
          },
          unit: {
            type: "string",
            description: "Simple measurement unit (e.g. 'g', 'tbsp', 'tsp', 'pcs', 'cup').",
          },
          category: {
            type: "string",
            enum: [...GROCERY_CATEGORIES],
          },
          substitutes: {
            type: "array",
            items: { type: "string" },
            maxItems: 3,
          },
        },
      },
    },
    steps: {
      type: "array",
      minItems: 4,
      maxItems: 6,
      description: "4 to 6 atomic, voice-friendly cooking steps.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["index", "instruction", "timerSeconds"],
        properties: {
          index: {
            type: "integer",
            minimum: 1,
          },
          instruction: {
            type: "string",
            description: "Atomic, hands-free voice-friendly instruction, <= 25 words.",
          },
          timerSeconds: {
            type: ["integer", "null"],
            minimum: 1,
            description: "Positive integer seconds if this step has a timed cook/simmer/rest, otherwise null.",
          },
        },
      },
    },
  },
} as const;

const RECIPE_ONLY_RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["status", "recipe"],
  properties: {
    status: {
      type: "string",
      enum: ["recipe"],
    },
    recipe: RECIPE_JSON_SCHEMA,
  },
} as const;

const QUESTION_OR_RECIPE_RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["status"],
  properties: {
    status: {
      type: "string",
      enum: ["question", "recipe"],
    },
    question: {
      type: "string",
      description:
        "Required when status is 'question'. One short mobile-friendly preference question.",
    },
    quickChips: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 4,
      description:
        "Required when status is 'question'. 3 to 4 short tappable answer chips.",
    },
    recipe: {
      ...RECIPE_JSON_SCHEMA,
      description: "Required when status is 'recipe'.",
    },
  },
} as const;

function buildSystemInstruction(mustReturnRecipe: boolean): string {
  const modeRule = mustReturnRecipe
    ? "You have reached the maximum number of questions. You MUST return status=\"recipe\" with a complete recipe now. Do NOT ask another question."
    : `You may either ask 1 short, mobile-friendly preference question (status="question" with 3-4 short tappable quickChips) to narrow down the user's craving, OR return status="recipe" immediately if you already have enough signal to craft a great tailored dish.`;

  return [
    "You are an expert solo-cook weekday lunch recipe designer for the eLunch app.",
    modeRule,
    "Every recipe you generate MUST strictly obey ALL of these constraints:",
    "- servings: 1 (single-serving solo cook).",
    "- activeMinutes: integer <= 25 (fast weekday lunch).",
    "- ingredients: at most 8 everyday solo-cook ingredients. Each ingredient MUST have a normalized lowercase name, positive quantity, simple unit, category strictly in [\"Produce\", \"Protein\", \"Pantry\", \"Dairy\"], and a substitutes array (0-3 items).",
    "- macros: explicit, realistic per-serving { carbsGrams, fatsGrams, proteinGrams } matching the ingredients.",
    "- source: \"ai\".",
    "- steps: 4 to 6 atomic, voice-friendly cooking steps numbered 1..N, each instruction <= 25 words, with timerSeconds set to a positive integer when timed or null otherwise.",
    "- Strictly respect all dietaryExclusions (never include excluded ingredients or their derivatives).",
    "- Never duplicate or closely copy any title in existingTitles.",
  ].join("\n");
}

function buildUserPrompt(payload: AiRecipeRequest, mustReturnRecipe: boolean): string {
  const lines: string[] = [];

  if (payload.dietaryExclusions.length > 0) {
    lines.push(`Dietary exclusions (STRICT): ${payload.dietaryExclusions.join(", ")}`);
  } else {
    lines.push("Dietary exclusions: none");
  }

  if (payload.existingTitles.length > 0) {
    lines.push(`Existing recipes to avoid duplicating: ${payload.existingTitles.join("; ")}`);
  }

  if (payload.answers.length === 0) {
    lines.push("Preference Q&A so far: none yet (this is turn 1 of up to 3 questions).");
  } else {
    lines.push(`Preference Q&A so far (${payload.answers.length}/${MAX_QUESTIONS}):`);
    payload.answers.forEach((entry, idx) => {
      lines.push(`${idx + 1}. Q: ${entry.question}`);
      lines.push(`   A: ${entry.answer}`);
    });
  }

  lines.push(
    mustReturnRecipe
      ? "Generate the final tailored 1-serving recipe JSON now."
      : "Decide whether to ask 1 concise follow-up question with 3-4 quickChips, or generate the final tailored 1-serving recipe JSON now."
  );

  return lines.join("\n");
}

function sanitizeRecipe(rawRecipe: Record<string, unknown>): Recipe {
  const rawActiveMinutes = Number(rawRecipe.activeMinutes);
  const clampedActiveMinutes = Number.isFinite(rawActiveMinutes)
    ? Math.min(25, Math.max(1, Math.round(rawActiveMinutes)))
    : 20;

  const rawIngredients = Array.isArray(rawRecipe.ingredients) ? rawRecipe.ingredients : [];
  const ingredients = rawIngredients.slice(0, 8).map((item) => {
    const ing = (item ?? {}) as Record<string, unknown>;
    const rawQty = Number(ing.quantity);
    const quantity = Number.isFinite(rawQty) && rawQty > 0 ? rawQty : 1;
    const rawSubs = Array.isArray(ing.substitutes) ? ing.substitutes : [];
    const substitutes = rawSubs
      .map((s) => String(s ?? "").trim())
      .filter((s) => s.length > 0);

    return {
      name: String(ing.name ?? "").trim().toLowerCase(),
      quantity,
      unit: String(ing.unit ?? "").trim() || "pcs",
      category: ing.category,
      substitutes,
    };
  });

  const rawSteps = Array.isArray(rawRecipe.steps) ? rawRecipe.steps : [];
  const steps = rawSteps.map((item, idx) => {
    const step = (item ?? {}) as Record<string, unknown>;
    const rawTimer = step.timerSeconds;
    let timerSeconds: number | null = null;
    if (typeof rawTimer === "number" && Number.isFinite(rawTimer)) {
      const rounded = Math.round(rawTimer);
      timerSeconds = rounded > 0 ? rounded : null;
    }

    return {
      index: idx + 1,
      instruction: String(step.instruction ?? "").trim(),
      timerSeconds,
    };
  });

  const rawTags = Array.isArray(rawRecipe.tags) ? rawRecipe.tags : [];
  const tags = rawTags
    .map((t) => String(t ?? "").trim())
    .filter((t) => t.length > 0);

  const sanitized = {
    ...rawRecipe,
    id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: String(rawRecipe.title ?? "").trim(),
    activeMinutes: clampedActiveMinutes,
    servings: 1 as const,
    source: "ai" as const,
    tags,
    ingredients,
    steps,
  };

  return RecipeSchema.parse(sanitized);
}

async function generateDishPhotoDataUrl(
  ai: GoogleGenAI,
  recipe: Recipe,
): Promise<string | undefined> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);
  try {
    const ingredientNames = recipe.ingredients.map((i) => i.name).join(", ");
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image",
      contents: [
        "Generate one appetizing, overhead editorial food photograph (square 1:1) of the finished single-serving dish.",
        "Warm natural studio lighting on a dark matte slate tabletop, modern ceramic bowl or plate, crisp focus, no text, no labels, no watermarks.",
        `Dish: ${recipe.title}`,
        `Key ingredients: ${ingredientNames}`,
      ].join("\n"),
      config: {
        responseModalities: [Modality.IMAGE],
        abortSignal: controller.signal,
        httpOptions: { timeout: 30_000 },
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      const image = part.inlineData;
      if (
        image?.data &&
        ["image/png", "image/jpeg", "image/webp"].includes(image.mimeType ?? "")
      ) {
        return `data:${image.mimeType};base64,${image.data}`;
      }
    }
    return undefined;
  } catch (err) {
    console.warn("AI dish photo generation skipped:", err instanceof Error ? err.message : err);
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}

aiRecipeRouter.post("/api/ai-recipe", async (req, res) => {
  const parsedRequest = AiRecipeRequestSchema.safeParse(req.body);
  if (!parsedRequest.success) {
    res.status(400).json({ error: "Invalid request payload" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: "GEMINI_API_KEY is not configured on the server." });
    return;
  }

  const requestData = parsedRequest.data;
  const mustReturnRecipe = requestData.answers.length >= MAX_QUESTIONS;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: MODEL_ID,
      system_instruction: buildSystemInstruction(mustReturnRecipe),
      input: buildUserPrompt(requestData, mustReturnRecipe),
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: mustReturnRecipe
          ? RECIPE_ONLY_RESPONSE_SCHEMA
          : QUESTION_OR_RECIPE_RESPONSE_SCHEMA,
      },
    });

    const outputText = interaction.output_text;
    if (!outputText) {
      throw new Error("Gemini returned an empty response.");
    }

    const rawJson = JSON.parse(outputText) as Record<string, unknown>;

    let validatedResponse: AiRecipeResponse;

    if (mustReturnRecipe || rawJson.status === "recipe") {
      if (!rawJson.recipe || typeof rawJson.recipe !== "object") {
        throw new Error("Gemini response did not include a recipe object.");
      }
      const sanitizedRecipe = sanitizeRecipe(rawJson.recipe as Record<string, unknown>);
      const imageUrl = await generateDishPhotoDataUrl(ai, sanitizedRecipe);
      const recipeWithPhoto: Recipe = imageUrl
        ? { ...sanitizedRecipe, imageUrl }
        : sanitizedRecipe;

      validatedResponse = AiRecipeResponseSchema.parse({
        status: "recipe",
        recipe: recipeWithPhoto,
      });
    } else if (rawJson.status === "question") {
      const question = String(rawJson.question ?? "").trim();
      const rawChips = Array.isArray(rawJson.quickChips) ? rawJson.quickChips : [];
      const quickChips = rawChips
        .map((chip) => String(chip ?? "").trim())
        .filter((chip) => chip.length > 0)
        .slice(0, 5);

      validatedResponse = AiRecipeResponseSchema.parse({
        status: "question",
        question,
        quickChips,
      });
    } else {
      throw new Error(`Unexpected response status from Gemini: ${String(rawJson.status)}`);
    }

    res.status(200).json(validatedResponse);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to generate AI recipe response.";
    res.status(502).json({ error: message });
  }
});
