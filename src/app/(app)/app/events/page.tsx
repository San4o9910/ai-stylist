import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { EventPlanner } from "@/components/event-planner";

export const metadata = { title: "Event planner · Atelier" };

export default async function EventsPage() {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";

  const events = await prisma.event.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { outfit: { select: { title: true } } },
  });

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Occasions</p>
        <h1 className="mt-1 text-3xl">Event planner</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pick an occasion and get a complete look — with the reasoning behind it.
        </p>
      </header>

      <EventPlanner isPremium={plan === "PREMIUM"} />

      {events.length > 0 && (
        <section className="space-y-3">
          <p className="eyebrow">Recent looks</p>
          {events.map((e) => (
            <Card key={e.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium">{e.title}</p>
                  {e.outfit && (
                    <p className="text-xs text-muted-foreground">{e.outfit.title}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}
