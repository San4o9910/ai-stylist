"use client";

import { useRef, useState, useTransition } from "react";
import { motion } from "framer-motion";
import { Camera, Check, X, Lock } from "lucide-react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { analyzeStyle, type StyleAnalysisView } from "@/server/actions/style";

const UNDERTONE_LABEL: Record<string, string> = {
  warm: "Warm undertone",
  cool: "Cool undertone",
  neutral: "Neutral undertone",
};

export function StyleAnalyzer({ initial }: { initial: StyleAnalysisView | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(initial?.imageUrl ?? null);
  const [result, setResult] = useState<StyleAnalysisView | null>(initial);
  const [error, setError] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [pending, startTransition] = useTransition();

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setError(null);
    setLocked(false);

    const data = new FormData();
    data.set("photo", file);
    startTransition(async () => {
      const res = await analyzeStyle(data);
      if (res.ok) setResult(res.data);
      else {
        setError(res.error);
        setLocked(res.code === "LIMIT_REACHED" || res.code === "PREMIUM_ONLY");
      }
    });
    e.target.value = "";
  }

  return (
    <div className="space-y-5">
      <Card
        role="button"
        tabIndex={0}
        onClick={() => !pending && inputRef.current?.click()}
        className="cursor-pointer border-dashed transition-colors hover:border-accent/50"
      >
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Your photo" className="size-32 rounded-2xl object-cover" />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-2xl bg-secondary">
              <Camera className="size-6 text-accent" />
            </div>
          )}
          <div>
            <h3 className="text-lg">
              {pending ? "Reading your colors…" : result ? "Analyze a new photo" : "Upload a selfie"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              A clear, well-lit photo gives the most accurate color read.
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={onFile}
          />
        </CardContent>
      </Card>

      {error && (
        <div className="space-y-2 text-center">
          <p className="flex items-center justify-center gap-2 text-sm text-destructive">
            {locked && <Lock className="size-4" />} {error}
          </p>
          {locked && (
            <Button variant="accent" asChild>
              <Link href="/app/upgrade">Go Premium for more analyses</Link>
            </Button>
          )}
        </div>
      )}

      {pending && (
        <div className="space-y-3">
          <div className="skeleton h-28 w-full" />
          <div className="skeleton h-20 w-full" />
          <div className="skeleton h-16 w-full" />
        </div>
      )}

      {result && !pending && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-wider text-primary-foreground/60">Your style</p>
              <h2 className="mt-1 font-display text-3xl text-primary-foreground">{result.styleName}</h2>
              <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">{result.summary}</p>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Your color season</p>
                <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-medium text-accent">
                  {UNDERTONE_LABEL[result.undertone] ?? result.undertone}
                </span>
              </div>
              <h3 className="mt-1 font-display text-2xl">{result.colorSeason}</h3>

              <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
                Colors that flatter you
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {result.bestColors.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm"
                  >
                    <span
                      aria-hidden
                      className="size-3 rounded-full border border-black/10"
                      style={{ backgroundColor: cssColor(c) }}
                    />
                    {c}
                  </span>
                ))}
              </div>

              {result.avoidColors.length > 0 && (
                <>
                  <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
                    Colors to use sparingly
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {result.avoidColors.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground"
                      >
                        <X className="size-3" /> {c}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <p className="eyebrow">Recommended pieces</p>
              <ul className="mt-3 space-y-2">
                {result.recommended.map((r) => (
                  <li key={r} className="flex items-center gap-2 text-sm">
                    <Check className="size-4 text-accent" /> {r}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

/** Best-effort mapping of a color name to a CSS color for the swatch dot. */
function cssColor(name: string): string {
  const n = name.toLowerCase().trim();
  const map: Record<string, string> = {
    cream: "#f5f0e6", ivory: "#fffff0", camel: "#c19a6b", olive: "#808000",
    burgundy: "#800020", navy: "#1b2a4a", charcoal: "#36454f", taupe: "#b38b6d",
    rust: "#b7410e", terracotta: "#c66b3d", "forest green": "#228b22",
    mustard: "#e1ad01", blush: "#de98a4", "dusty rose": "#c4a4a4",
  };
  if (map[n]) return map[n];
  const base = n.replace(/^(deep|soft|bright|muted|warm|cool|light|dark|pale)\s+/, "");
  return CSS_KEYWORDS.has(base) ? base : "#cbb8a6";
}

const CSS_KEYWORDS = new Set([
  "black", "white", "gray", "grey", "red", "green", "blue", "yellow", "orange",
  "purple", "pink", "brown", "beige", "teal", "maroon", "navy", "olive", "tan",
  "gold", "silver", "coral", "salmon", "khaki", "lavender", "plum", "indigo",
]);
