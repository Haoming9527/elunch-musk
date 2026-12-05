import { z } from "zod";

export const cookingMotions = ["cut", "mix", "pour", "toss", "heat", "serve"] as const;
export const CookingAnimation = z.object({
  stepNumber: z.number().int().positive(),
  phases: z.array(z.object({
    motion: z.enum(cookingMotions),
    ingredientIndex: z.number().int().min(1),
    caption: z.string().trim().min(1).max(160),
  })).min(1).max(6),
});
export type CookingAnimation = z.infer<typeof CookingAnimation>;
