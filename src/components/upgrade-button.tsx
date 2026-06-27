"use client";

import { useState, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createCheckoutSession } from "@/server/actions/billing";
import { PRICING } from "@/lib/billing/plans";

export function UpgradeButton() {
  const [interval, setInterval] = useState<"month" | "year">("year");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function checkout() {
    setError(null);
    startTransition(async () => {
      const res = await createCheckoutSession(interval);
      if (res.ok) window.location.href = res.data.url;
      else setError(res.error);
    });
  }

  const p = PRICING.premium;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1">
        <button
          onClick={() => setInterval("month")}
          className={cn(
            "rounded-xl py-2.5 text-sm font-medium transition-colors",
            interval === "month" ? "bg-background shadow-soft" : "text-muted-foreground",
          )}
        >
          Monthly
        </button>
        <button
          onClick={() => setInterval("year")}
          className={cn(
            "relative rounded-xl py-2.5 text-sm font-medium transition-colors",
            interval === "year" ? "bg-background shadow-soft" : "text-muted-foreground",
          )}
        >
          Annual
          <span className="ml-1.5 rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] text-accent">
            -{p.annualSavingsPct}%
          </span>
        </button>
      </div>

      <div className="text-center">
        {interval === "year" ? (
          <p className="font-display text-4xl">
            ${p.annualPerMonth}
            <span className="text-base font-normal text-muted-foreground">/mo</span>
          </p>
        ) : (
          <p className="font-display text-4xl">
            ${p.price}
            <span className="text-base font-normal text-muted-foreground">/mo</span>
          </p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">
          {interval === "year"
            ? `Billed $${p.annualPrice} yearly`
            : `Billed $${p.price} monthly`}
        </p>
      </div>

      <Button onClick={checkout} disabled={pending} variant="accent" size="lg" className="w-full">
        <Sparkles className={pending ? "animate-pulse" : ""} />
        {pending ? "Opening secure checkout…" : "Start Premium"}
      </Button>
      {error && <p className="text-center text-sm text-destructive">{error}</p>}
    </div>
  );
}
