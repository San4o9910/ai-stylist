"use server";

import { revalidatePath } from "next/cache";
import type { EventType } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { consumeQuota, QuotaError } from "@/lib/billing/usage";
import { generateOutfit } from "@/lib/ai/outfit";
import { AiError } from "@/lib/ai/complete";
import { summarizeProfile } from "@/lib/profile-summary";
import { toMessage } from "@/lib/utils";
import type { ActionResult } from "./style";
import type { OutfitView } from "./outfit";

const EVENT_LABELS: Record<EventType, string> = {
  WEDDING: "Wedding",
  DATE: "Date",
  INTERVIEW: "Job interview",
  PARTY: "Party",
  VACATION: "Vacation",
  BUSINESS_MEETING: "Business meeting",
  GYM: "Gym",
};

/**
 * Premium-only: plans a complete look for a specific occasion, persists the
 * Event with its linked Outfit, and returns the look with its rationale.
 */
export async function planEventOutfit(
  type: EventType,
  notes?: string,
): Promise<ActionResult<OutfitView>> {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";

  try {
    // Throws PREMIUM_ONLY for free users -> surfaced as a paywall in the UI.
    await consumeQuota(user.id, plan, "EVENT_PLANNER");

    const occasion = EVENT_LABELS[type];
    const wardrobe = await prisma.wardrobeItem.findMany({
      where: { userId: user.id },
      take: 30,
      orderBy: { createdAt: "desc" },
    });

    const result = await generateOutfit({
      styleProfile: summarizeProfile(user.profile),
      occasion: notes ? `${occasion} — ${notes}` : occasion,
      season: currentSeason(),
      wardrobe: wardrobe.length
        ? wardrobe.map((w) => `${w.name} (${w.category.toLowerCase()})`)
        : undefined,
    });

    // Persist outfit + event together so the planner has history.
    await prisma.$transaction(async (tx) => {
      const outfit = await tx.outfit.create({
        data: {
          userId: user.id,
          source: "EVENT",
          title: result.title,
          occasion,
          rationale: result.rationale,
          topText: result.top,
          bottomText: result.bottom,
          outerText: result.outerwear,
          shoesText: result.shoes,
          accessories: result.accessories,
          context: { eventType: type },
        },
      });
      await tx.event.create({
        data: {
          userId: user.id,
          type,
          title: occasion,
          notes: notes ?? null,
          outfitId: outfit.id,
        },
      });
    });

    revalidatePath("/app/events");
    return { ok: true, data: result };
  } catch (err) {
    if (err instanceof QuotaError) return { ok: false, error: err.message, code: err.reason };
    if (err instanceof AiError) return { ok: false, error: err.message };
    return { ok: false, error: toMessage(err, "Could not plan this look.") };
  }
}

function currentSeason(date = new Date()): string {
  const m = date.getMonth();
  if (m <= 1 || m === 11) return "WINTER";
  if (m <= 4) return "SPRING";
  if (m <= 7) return "SUMMER";
  return "AUTUMN";
}
