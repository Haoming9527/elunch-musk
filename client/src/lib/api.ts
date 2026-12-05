import { HealthResponseSchema, type HealthResponse } from "@elunch/shared";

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
