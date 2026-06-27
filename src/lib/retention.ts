import { prisma } from "@/lib/prisma";
import { startOfUtcDay } from "@/lib/utils";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Current consecutive-day streak of stylist activity.
 *
 * Every AI action writes a per-UTC-day UsageRecord, so the set of distinct days
 * with records is our activity log. A streak is unbroken if the most recent
 * active day is today or yesterday, then counted backwards day by day.
 */
export async function getStreak(userId: string): Promise<number> {
  const rows = await prisma.usageRecord.findMany({
    where: { userId },
    distinct: ["day"],
    orderBy: { day: "desc" },
    select: { day: true },
    take: 365,
  });
  if (rows.length === 0) return 0;

  const days = rows.map((r) => startOfUtcDay(r.day).getTime());
  const today = startOfUtcDay().getTime();

  // Streak only counts if active today or yesterday; otherwise it's broken.
  if (days[0] !== today && days[0] !== today - DAY_MS) return 0;

  let streak = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i - 1] - days[i] === DAY_MS) streak++;
    else break;
  }
  return streak;
}
