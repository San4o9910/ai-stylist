import type { AiFeature, Plan } from "@prisma/client";

/** Daily free-tier quotas. Premium is effectively unlimited (soft cap). */
export const FREE_DAILY_LIMITS: Record<AiFeature, number> = {
  STYLE_ANALYSIS: 1,
  OUTFIT_GENERATION: 3,
  EVENT_PLANNER: 1,
  WARDROBE_SCAN: 5,
  CHAT: 5,
};

export const PREMIUM_DAILY_LIMITS: Record<AiFeature, number> = {
  STYLE_ANALYSIS: 50,
  OUTFIT_GENERATION: 200,
  EVENT_PLANNER: 100,
  WARDROBE_SCAN: 500,
  CHAT: 1000,
};

export function limitsFor(plan: Plan) {
  return plan === "PREMIUM" ? PREMIUM_DAILY_LIMITS : FREE_DAILY_LIMITS;
}

/** Features fully gated behind Premium (free users see a paywall). */
export const PREMIUM_ONLY_FEATURES: AiFeature[] = ["EVENT_PLANNER", "WARDROBE_SCAN"];

export const PRICING = {
  premium: {
    name: "Premium",
    price: 9.99,
    interval: "month",
    annualPrice: 79.99,
    annualPerMonth: 6.67,
    annualSavingsPct: 33,
    features: [
      "Unlimited daily outfits",
      "Advanced AI style + color analysis",
      "Digital wardrobe with AI tagging",
      "Event outfit planner",
      "Priority stylist chat",
    ],
  },
  free: {
    name: "Free",
    price: 0,
    interval: "month",
    features: [
      "1 style analysis / day",
      "3 daily outfits",
      "Basic stylist chat",
    ],
  },
} as const;
