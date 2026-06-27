import Link from "next/link";
import { Settings, Flame } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { greeting } from "@/lib/utils";
import { Wordmark } from "@/components/brand/wordmark";
import { DailyOutfit } from "@/components/daily-outfit";
import { summarizeProfile } from "@/lib/profile-summary";
import { usageSummary } from "@/lib/billing/usage";
import { getStreak } from "@/lib/retention";

export default async function HomePage() {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";

  const [latestOutfit, usage, streak] = await Promise.all([
    prisma.outfit.findFirst({
      where: { userId: user.id, source: "DAILY" },
      orderBy: { createdAt: "desc" },
    }),
    usageSummary(user.id, plan),
    getStreak(user.id),
  ]);

  const outfitQuota = usage.OUTFIT_GENERATION;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="eyebrow">{greeting()}</p>
          <h1 className="mt-1 text-3xl">{user.profile?.displayName ?? "Welcome"}</h1>
        </div>
        <div className="flex items-center gap-3">
          <Wordmark />
          <Link
            href="/app/settings"
            aria-label="Settings"
            className="flex size-9 items-center justify-center rounded-full bg-secondary text-muted-foreground transition-colors hover:text-foreground"
          >
            <Settings className="size-4" />
          </Link>
        </div>
      </header>

      {streak > 0 && (
        <div className="flex items-center gap-2 rounded-2xl bg-accent/10 px-4 py-2.5 text-sm">
          <Flame className="size-4 text-accent" />
          <span className="font-medium text-accent">{streak}-day style streak</span>
          <span className="text-muted-foreground">
            · {streak === 1 ? "come back tomorrow to keep it going" : "keep it going"}
          </span>
        </div>
      )}

      <DailyOutfit
        styleProfile={summarizeProfile(user.profile)}
        isPremium={plan === "PREMIUM"}
        remaining={outfitQuota.remaining}
        limit={outfitQuota.limit}
        initialOutfit={
          latestOutfit
            ? {
                title: latestOutfit.title,
                top: latestOutfit.topText,
                bottom: latestOutfit.bottomText,
                outerwear: latestOutfit.outerText,
                shoes: latestOutfit.shoesText,
                accessories: latestOutfit.accessories,
                rationale: latestOutfit.rationale,
              }
            : null
        }
      />
    </div>
  );
}
