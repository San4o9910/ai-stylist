"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { completeOnboarding } from "@/server/actions/profile";

const STYLES = ["MINIMAL", "CASUAL", "BUSINESS", "STREETWEAR", "LUXURY", "SPORT"] as const;
const LIFESTYLES = ["WORK", "UNIVERSITY", "TRAVEL", "EVENTS"] as const;
const COLORS = ["Black", "White", "Beige", "Navy", "Olive", "Burgundy", "Grey", "Cream"];

const label = (s: string) => s[0] + s.slice(1).toLowerCase().replace("_", " ");

export function OnboardingFlow() {
  const [styles, setStyles] = useState<string[]>([]);
  const [lifestyles, setLifestyles] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  function submit() {
    setError(null);
    startTransition(async () => {
      const res = await completeOnboarding({
        preferredStyles: styles,
        lifestyles,
        favoriteColors: colors,
      });
      if (res && !res.ok) setError(res.error);
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8"
    >
      <div>
        <p className="eyebrow">Welcome</p>
        <h1 className="mt-2 text-4xl leading-tight">Discover your personal style</h1>
        <p className="mt-2 text-muted-foreground">A few taps and your stylist is ready.</p>
      </div>

      <Section title="Preferred style" hint="Pick what feels like you">
        <Chips options={STYLES} selected={styles} onToggle={(v) => toggle(styles, setStyles, v)} />
      </Section>

      <Section title="Favorite colors">
        <Chips options={COLORS} selected={colors} onToggle={(v) => toggle(colors, setColors, v)} raw />
      </Section>

      <Section title="Lifestyle">
        <Chips
          options={LIFESTYLES}
          selected={lifestyles}
          onToggle={(v) => toggle(lifestyles, setLifestyles, v)}
        />
      </Section>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button
        size="lg"
        variant="accent"
        className="w-full"
        disabled={pending || styles.length === 0}
        onClick={submit}
      >
        {pending ? "Setting up…" : "Enter Atelier"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Height and fit details are optional and added later in Settings.
      </p>
    </motion.div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-display text-lg">{title}</h2>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Chips({
  options,
  selected,
  onToggle,
  raw,
}: {
  options: readonly string[];
  selected: string[];
  onToggle: (v: string) => void;
  raw?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = selected.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={() => onToggle(o)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition-all active:scale-95",
              active
                ? "border-accent bg-accent text-accent-foreground shadow-soft"
                : "border-border bg-card hover:border-accent/40",
            )}
          >
            {raw ? o : label(o)}
          </button>
        );
      })}
    </div>
  );
}
