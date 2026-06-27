"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Briefcase, PartyPopper, Plane, Dumbbell, Sparkles, GlassWater, Lock,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { EventType } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { planEventOutfit } from "@/server/actions/event";
import type { OutfitView } from "@/server/actions/outfit";

const EVENTS: { type: EventType; label: string; icon: LucideIcon }[] = [
  { type: "WEDDING", label: "Wedding", icon: Sparkles },
  { type: "DATE", label: "Date", icon: Heart },
  { type: "INTERVIEW", label: "Interview", icon: Briefcase },
  { type: "PARTY", label: "Party", icon: PartyPopper },
  { type: "VACATION", label: "Vacation", icon: Plane },
  { type: "BUSINESS_MEETING", label: "Business", icon: GlassWater },
  { type: "GYM", label: "Gym", icon: Dumbbell },
];

export function EventPlanner({ isPremium }: { isPremium: boolean }) {
  const [selected, setSelected] = useState<EventType | null>(null);
  const [notes, setNotes] = useState("");
  const [outfit, setOutfit] = useState<OutfitView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [pending, startTransition] = useTransition();

  function plan() {
    if (!selected) return;
    setError(null);
    setOutfit(null);
    startTransition(async () => {
      const res = await planEventOutfit(selected, notes.trim() || undefined);
      if (res.ok) setOutfit(res.data);
      else {
        setError(res.error);
        setLocked(res.code === "PREMIUM_ONLY");
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-2.5">
        {EVENTS.map(({ type, label, icon: Icon }) => {
          const active = selected === type;
          return (
            <button
              key={type}
              onClick={() => setSelected(type)}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-xs transition-all",
                active
                  ? "border-accent bg-accent/10 text-accent shadow-soft"
                  : "border-border text-muted-foreground hover:border-accent/40",
              )}
            >
              <Icon className="size-5" />
              {label}
            </button>
          );
        })}
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
        placeholder="Any details? e.g. outdoor, black-tie, summer evening…"
        className="w-full resize-none rounded-2xl bg-secondary px-4 py-3 text-sm outline-none ring-accent/40 focus:ring-2"
      />

      <Button onClick={plan} disabled={!selected || pending} variant="accent" className="w-full">
        <Sparkles className={pending ? "animate-pulse" : ""} />
        {pending ? "Styling your look…" : "Plan my outfit"}
      </Button>

      {error && (
        <div className="space-y-3 text-center">
          <p className="flex items-center justify-center gap-2 text-sm text-destructive">
            {locked && <Lock className="size-4" />} {error}
          </p>
          {locked && !isPremium && (
            <Button variant="accent" asChild>
              <Link href="/app/upgrade">Unlock the event planner</Link>
            </Button>
          )}
        </div>
      )}

      {pending && (
        <div className="space-y-3">
          <div className="skeleton h-28 w-full" />
          <div className="skeleton h-16 w-full" />
        </div>
      )}

      <AnimatePresence mode="wait">
        {outfit && !pending && (
          <motion.div
            key={outfit.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-wider text-primary-foreground/60">
                  Your look
                </p>
                <h2 className="mt-1 font-display text-2xl text-primary-foreground">{outfit.title}</h2>
                <ul className="mt-4 space-y-2">
                  {outfit.outerwear && <Row label="Layer" value={outfit.outerwear} />}
                  {outfit.top && <Row label="Top" value={outfit.top} />}
                  {outfit.bottom && <Row label="Bottom" value={outfit.bottom} />}
                  {outfit.shoes && <Row label="Shoes" value={outfit.shoes} />}
                </ul>
                {outfit.accessories.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {outfit.accessories.map((a) => (
                      <span
                        key={a}
                        className="rounded-full bg-primary-foreground/10 px-3 py-1 text-xs text-primary-foreground/80"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <p className="eyebrow">Why this works</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{outfit.rationale}</p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-xs uppercase tracking-wider text-primary-foreground/50">{label}</span>
      <span className="text-right text-sm font-medium text-primary-foreground">{value}</span>
    </li>
  );
}
