import { z } from "zod";

export const onboardingSchema = z.object({
  displayName: z.string().trim().min(1).max(60).optional(),
  preferredStyles: z
    .array(z.enum(["MINIMAL", "CASUAL", "BUSINESS", "STREETWEAR", "LUXURY", "SPORT"]))
    .min(1, "Pick at least one style"),
  favoriteColors: z.array(z.string().trim().min(1)).max(8),
  lifestyles: z.array(z.enum(["WORK", "UNIVERSITY", "TRAVEL", "EVENTS"])).default([]),
  heightCm: z.coerce.number().int().min(120).max(230).optional(),
  bodyNotes: z.string().trim().max(280).optional(),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
