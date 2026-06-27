import type { AiFeature, Plan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { startOfUtcDay } from "@/lib/utils";
import { limitsFor, PREMIUM_ONLY_FEATURES } from "./plans";

export class QuotaError extends Error {
  constructor(
    readonly feature: AiFeature,
    readonly reason: "PREMIUM_ONLY" | "LIMIT_REACHED",
  ) {
    super(reason === "PREMIUM_ONLY" ? "This feature requires Premium." : "Daily limit reached.");
    this.name = "QuotaError";
  }
}

/**
 * Atomically checks and increments a user's daily usage for a feature.
 * Throws QuotaError when the action is not allowed — call BEFORE the AI request.
 */
export async function consumeQuota(userId: string, plan: Plan, feature: AiFeature) {
  if (plan !== "PREMIUM" && PREMIUM_ONLY_FEATURES.includes(feature)) {
    throw new QuotaError(feature, "PREMIUM_ONLY");
  }

  const limit = limitsFor(plan)[feature];
  const day = startOfUtcDay();

  const record = await prisma.usageRecord.upsert({
    where: { userId_feature_day: { userId, feature, day } },
    update: { count: { increment: 1 } },
    create: { userId, feature, day, count: 1 },
  });

  if (record.count > limit) {
    // Roll back the increment so the counter reflects reality.
    await prisma.usageRecord.update({
      where: { userId_feature_day: { userId, feature, day } },
      data: { count: { decrement: 1 } },
    });
    throw new QuotaError(feature, "LIMIT_REACHED");
  }

  return { used: record.count, limit, remaining: Math.max(0, limit - record.count) };
}

export async function usageSummary(userId: string, plan: Plan) {
  const day = startOfUtcDay();
  const records = await prisma.usageRecord.findMany({ where: { userId, day } });
  const limits = limitsFor(plan);
  const byFeature = Object.fromEntries(
    (Object.keys(limits) as AiFeature[]).map((f) => {
      const used = records.find((r) => r.feature === f)?.count ?? 0;
      return [f, { used, limit: limits[f], remaining: Math.max(0, limits[f] - used) }];
    }),
  );
  return byFeature;
}
