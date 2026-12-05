import {
  AiRecipeResponseSchema,
  HealthResponseSchema,
  type AiRecipeRequest,
  type AiRecipeResponse,
  type HealthResponse,
} from "@elunch/shared";

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch("/api/health", {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  const data: unknown = await response.json();
  return HealthResponseSchema.parse(data);
}

export async function requestAiRecipe(
  payload: AiRecipeRequest,
): Promise<AiRecipeResponse> {
  const response = await fetch("/api/ai-recipe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `AI recipe request failed with status ${response.status}`;
    try {
      const errBody: unknown = await response.json();
      if (
        errBody &&
        typeof errBody === "object" &&
        "error" in errBody &&
        typeof (errBody as { error?: unknown }).error === "string" &&
        (errBody as { error: string }).error.trim().length > 0
      ) {
        errorMessage = (errBody as { error: string }).error;
      }
    } catch {
      // Ignore non-JSON error responses
    }
    throw new Error(errorMessage);
  }

  const data: unknown = await response.json();
  return AiRecipeResponseSchema.parse(data);
}
