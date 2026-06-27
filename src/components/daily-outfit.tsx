"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { RefreshCw, Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { generateDailyOutfit, type OutfitView } from "@/server/actions/outfit";

const ROWS: { key: keyof OutfitView; label: string }[] = [
  { key: "outerwear", label: "Layer" },
  { key: "top", label: "Top" },
  { key: "bottom", label: "Bottom" },
  { key: "shoes", label: "Shoes" },
];

export function DailyOutfit({
  styleProfile,
  initialOutfit,
  isPremium,
  remaining,
  limit,
}: {
  styleProfile: string;
  initialOutfit: OutfitView | null;
  isPremium: boolean;
  remaining: number;
  limit: number;
}) {
  const [outfit, setOutfit] = useState<OutfitView | null>(initialOutfit);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [left, setLeft] = useState(remaining);
  const [pending, startTransition] = useTransition();

  function generate() {
    setError(null);
    startTransition(async () => {
      const res = await generateDailyOutfit();
      if (res.ok) {
        setOutfit(res.data);
        setLocked(false);
        setLeft((n) => Math.max(0, n - 1));
      } else {
        setError(res.error);
        setLocked(res.code === "LIMIT_REACHED" || res.code === "PREMIUM_ONLY");
      }
    });
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Today&apos;s outfit</p>
          {outfit && <span className="text-sm text-muted-foreground">{outfit.title}</span>}
        </div>

        {!outfit && !pending && (
          <div className="py-10 text-center">
            <h3 className="text-2xl">Let&apos;s find your look</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Generate a head-to-toe outfit tuned to your style and the season.
            </p>
          </div>
        )}

        {pending && (
          <div className="space-y-3 py-4">
            {ROWS.map((r) => (
              <div key={r.key} className="skeleton h-12 w-full" />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {outfit && !pending && (
            <motion.div
              key={outfit.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 space-y-2.5"
            >
              {ROWS.filter((r) => outfit[r.key]).map((r) => (
                <div
                  key={r.key}
                  className="flex items-center justify-between rounded-2xl bg-secondary/60 px-4 py-3"
                >
                  <span className="text-xs uppercase tracking-wider text-muted-foreground">
                    {r.label}
                  </span>
                  <span className="text-right text-sm font-medium">{outfit[r.key] as string}</span>
                </div>
              ))}
              {outfit.accessories.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {outfit.accessories.map((a) => (
                    <span key={a} className="rounded-full bg-accent/10 px-3 py-1 text-xs text-accent">
                      {a}
                    </span>
                  ))}
                </div>
              )}
              <p className="pt-2 text-sm leading-relaxed text-muted-foreground">{outfit.rationale}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <div className="mt-4 space-y-2">
            <p className="flex items-center gap-2 text-sm text-destructive">
              {locked && <Lock className="size-4" />} {error}
            </p>
            {locked && (
              <Button variant="accent" className="w-full" asChild>
                <Link href="/app/upgrade">Go Premium for unlimited outfits</Link>
              </Button>
            )}
          </div>
        )}

        {!locked && (
          <Button onClick={generate} disabled={pending} className="mt-5 w-full" variant="accent">
            <RefreshCw className={pending ? "animate-spin" : ""} />
            {outfit ? "Generate another outfit" : "Generate today's outfit"}
          </Button>
        )}

        {!isPremium && !locked && (
          <p className="mt-2.5 text-center text-xs text-muted-foreground">
            {left} of {limit} free looks left today ·{" "}
            <Link href="/app/upgrade" className="font-medium text-accent hover:underline">
              go unlimited
            </Link>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
