"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { onboardingSchema } from "@/lib/validations/profile";
import { generateOutfit } from "@/lib/ai/outfit";
import { summarizeProfile } from "@/lib/profile-summary";
import type { ActionResult } from "./style";

export async function completeOnboarding(
  raw: unknown,
): Promise<ActionResult<{ done: true }>> {
  const user = await requireUser();
  const parsed = onboardingSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }
  const data = parsed.data;

  const profile = await prisma.profile.upsert({
    where: { userId: user.id },
    update: { ...data, onboardingDone: true },
    create: { userId: user.id, ...data, onboardingDone: true },
  });

  // Activation: generate a first look so the home screen lands on value, not an
  // empty state. Best-effort and free — it deliberately does NOT consume quota,
  // and a failure never blocks finishing onboarding.
  try {
    const result = await generateOutfit({
      styleProfile: summarizeProfile(profile),
      occasion: "Your first look",
      season: currentSeason(),
    });
    await prisma.outfit.create({
      data: {
        userId: user.id,
        source: "DAILY",
        title: result.title,
        occasion: "Your first look",
        rationale: result.rationale,
        topText: result.top,
        bottomText: result.bottom,
        outerText: result.outerwear,
        shoesText: result.shoes,
        accessories: result.accessories,
        context: { welcome: true, season: currentSeason() },
      },
    });
  } catch {
    // Non-fatal: user still lands in the app and can generate on demand.
  }

  redirect("/app");
}

function currentSeason(date = new Date()): string {
  const m = date.getMonth();
  if (m <= 1 || m === 11) return "WINTER";
  if (m <= 4) return "SPRING";
  if (m <= 7) return "SUMMER";
  return "AUTUMN";
}
