import { Shirt } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";

export const metadata = { title: "Saved looks · Atelier" };

const SOURCE_LABEL: Record<string, string> = {
  DAILY: "Daily",
  EVENT: "Event",
  WARDROBE: "Wardrobe",
  CHAT: "Chat",
};

export default async function OutfitsPage() {
  const user = await requireUser();
  const outfits = await prisma.outfit.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Your looks</p>
        <h1 className="mt-1 text-3xl">Saved outfits</h1>
      </header>

      {outfits.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="No looks yet"
          body="Generate a daily outfit or plan an event look and it will be saved here."
        />
      ) : (
        <div className="space-y-3">
          {outfits.map((o) => {
            const pieces = [o.outerText, o.topText, o.bottomText, o.shoesText].filter(Boolean);
            return (
              <Card key={o.id} className="overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg">{o.title}</h3>
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-muted-foreground">
                      {SOURCE_LABEL[o.source] ?? o.source}
                    </span>
                  </div>
                  {o.occasion && o.occasion !== "Today" && (
                    <p className="mt-0.5 text-xs text-muted-foreground">{o.occasion}</p>
                  )}
                  <p className="mt-2 text-sm text-muted-foreground">{pieces.join(" · ")}</p>
                  {o.accessories.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {o.accessories.map((a) => (
                        <span key={a} className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] text-accent">
                          {a}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
