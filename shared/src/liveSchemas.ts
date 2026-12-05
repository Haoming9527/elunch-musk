import { z } from "zod";
import { RecipeSchema } from "./schemas.js";

export const LiveInput = z.discriminatedUnion("type", [
  z.object({ type: z.literal("start"), recipe: RecipeSchema.refine(r => r.steps.length > 0 && r.steps.every((s,i) => s.index === i + 1), "Expected numbered recipe steps") }),
  z.object({ type: z.literal("text"), text: z.string().trim().min(1).max(1500) }),
  z.object({ type: z.literal("audio_end") }),
]);

export const CookingTool = z.discriminatedUnion("name", [
  z.object({ name: z.literal("set_timer"), args: z.object({ label: z.string().min(1).max(100), durationSeconds: z.number().int().positive().max(86400) }) }),
  z.object({ name: z.literal("update_step"), args: z.object({ stepNumber: z.number().int().positive() }) }),
  z.object({ name: z.literal("flag_missing_ingredient"), args: z.object({ itemName: z.string().trim().min(1).max(100) }) }),
  z.object({ name: z.literal("complete_cooking"), args: z.object({}) }),
]);
export type CookingAction = z.infer<typeof CookingTool>;

export const CookingImage = z.discriminatedUnion("status", [
  z.object({ status: z.literal("loading"), step: z.number().int().positive() }),
  z.object({ status: z.literal("ready"), step: z.number().int().positive(), mimeType: z.enum(["image/png","image/jpeg","image/webp"]), data: z.string().min(1) }),
  z.object({ status: z.literal("failed"), step: z.number().int().positive() }),
]);
export type CookingImage = z.infer<typeof CookingImage>;
