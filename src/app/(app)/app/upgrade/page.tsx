import { redirect } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { UpgradeButton } from "@/components/upgrade-button";
import { PRICING } from "@/lib/billing/plans";

export const metadata = { title: "Go Premium · Atelier" };

export default async function UpgradePage() {
  const user = await requireUser();
  if ((user.subscription?.plan ?? "FREE") === "PREMIUM") redirect("/app/settings");

  return (
    <div className="space-y-6">
      <header className="text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent/10">
          <Sparkles className="size-6 text-accent" />
        </div>
        <h1 className="mt-4 font-display text-3xl">Unlock your full stylist</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Unlimited looks, your digital wardrobe, and the event planner.
        </p>
      </header>

      <Card className="border-accent/40 shadow-lift ring-1 ring-accent/20">
        <CardContent className="p-7">
          <ul className="space-y-3 text-sm">
            {PRICING.premium.features.map((f) => (
              <li key={f} className="flex items-center gap-2.5">
                <span className="flex size-5 items-center justify-center rounded-full bg-accent/10">
                  <Check className="size-3 text-accent" />
                </span>
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-7">
            <UpgradeButton />
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Cancel anytime. Secure payments by Stripe.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
