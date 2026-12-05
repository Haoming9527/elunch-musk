import { Router } from "express";
import { HealthResponseSchema, type HealthResponse } from "@elunch/shared";

export const healthRouter = Router();

healthRouter.get("/api/health", (_req, res) => {
  const payload: HealthResponse = HealthResponseSchema.parse({
    ok: true,
    ts: new Date().toISOString(),
  });
  res.status(200).json(payload);
});
