import Link from "next/link";
import { Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ManageBillingButton } from "@/components/manage-billing-button";
import { SignOutButton } from "@/components/sign-out-button";
import { usageSummary } from "@/lib/billing/usage";

export default async function SettingsPage() {
  const user = await requireUser();
  const plan = user.subscription?.plan ?? "FREE";
  const usage = await usageSummary(user.id, plan);

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Account</p>
        <h1 className="mt-1 text-3xl">Settings</h1>
      </header>

      <Card>
        <CardContent className="space-y-3 p-6">
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <p className="text-lg">
            Plan: <span className="font-medium">{plan === "PREMIUM" ? "Premium" : "Free"}</span>
          </p>
          {plan === "PREMIUM" ? (
            <ManageBillingButton />
          ) : (
            <Button variant="accent" className="w-full" asChild>
              <Link href="/app/upgrade">
                <Sparkles /> Upgrade to Premium
              </Link>
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <p className="eyebrow">Today&apos;s usage</p>
          <div className="mt-3 space-y-2">
            {Object.entries(usage).map(([feature, u]) => (
              <div key={feature} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{feature.replaceAll("_", " ").toLowerCase()}</span>
                <span className="font-medium">
                  {u.used} / {u.limit}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <SignOutButton />
    </div>
  );
}
