"use server";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeQuota, QuotaError } from "@/lib/billing/usage";
import { generateOutfit } from "@/lib/ai/outfit";
import { AiError } from "@/lib/ai/complete";
import { summarizeProfile } from "@/lib/profile-summary";
import { toMessage } from "@/lib/utils";
import type { ActionResult } from "./style";

export interface OutfitView {
  title: string;
  top: string | null;
  bottom: string | null;
  outerwear: string | null;
  shoes: string | null;
  accessories: string[];
  rationale: string;
}

/**
 * Generates a daily outfit for the signed-in user and persists it.
 * `occasion` lets the same pipeline serve the event planner.
 */
export async function generateDailyOutfit(occasion?: string): Promise<ActionResult<OutfitView>> {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";

  try {
    await consumeQuota(user.id, plan, "OUTFIT_GENERATION");

    // Encourage variety by telling the model what it produced recently.
    const recent = await prisma.outfit.findMany({
      where: { userId: user.id, source: "DAILY" },
      orderBy: { createdAt: "desc" },
      take: 3,
      select: { title: true },
    });

    const result = await generateOutfit({
      styleProfile: summarizeProfile(user.profile),
      occasion: occasion ?? "Today",
      season: currentSeason(),
      avoid: recent.map((r) => r.title),
    });

    await prisma.outfit.create({
      data: {
        userId: user.id,
        source: occasion ? "EVENT" : "DAILY",
        title: result.title,
        occasion: occasion ?? "Today",
        rationale: result.rationale,
        topText: result.top,
        bottomText: result.bottom,
        outerText: result.outerwear,
        shoesText: result.shoes,
        accessories: result.accessories,
        context: { season: currentSeason() },
      },
    });

    return { ok: true, data: result };
  } catch (err) {
    if (err instanceof QuotaError) return { ok: false, error: err.message, code: err.reason };
    if (err instanceof AiError) return { ok: false, error: err.message };
    return { ok: false, error: toMessage(err, "Could not generate an outfit.") };
  }
}

function currentSeason(date = new Date()): string {
  const m = date.getMonth();
  if (m <= 1 || m === 11) return "WINTER";
  if (m <= 4) return "SPRING";
  if (m <= 7) return "SUMMER";
  return "AUTUMN";
}
