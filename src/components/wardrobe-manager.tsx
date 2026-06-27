"use client";

import { useRef, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Sparkles, Trash2, X, Shirt } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  addWardrobeItem,
  deleteWardrobeItem,
  createOutfitFromWardrobe,
  type WardrobeItemView,
} from "@/server/actions/wardrobe";
import type { OutfitView } from "@/server/actions/outfit";

export type { WardrobeItemView };

export function WardrobeManager({ initialItems }: { initialItems: WardrobeItemView[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<WardrobeItemView[]>(initialItems);
  const [error, setError] = useState<string | null>(null);
  const [outfit, setOutfit] = useState<OutfitView | null>(null);
  const [uploading, startUpload] = useTransition();
  const [building, startBuild] = useTransition();

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const data = new FormData();
    data.set("photo", file);
    startUpload(async () => {
      const res = await addWardrobeItem(data);
      if (res.ok) setItems((prev) => [res.data, ...prev]); // instant, no reload
      else setError(res.error);
    });
    e.target.value = "";
  }

  function remove(id: string) {
    const snapshot = items;
    setItems((prev) => prev.filter((i) => i.id !== id)); // optimistic
    startUpload(async () => {
      const res = await deleteWardrobeItem(id);
      if (!res.ok) setItems(snapshot); // rollback on failure
    });
  }

  function buildOutfit() {
    setError(null);
    startBuild(async () => {
      const res = await createOutfitFromWardrobe();
      if (res.ok) setOutfit(res.data);
      else setError(res.error);
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex gap-3">
        <Button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          variant="secondary"
          className="flex-1"
        >
          <Plus /> {uploading ? "Tagging…" : "Add item"}
        </Button>
        <Button
          onClick={buildOutfit}
          disabled={building || items.length === 0}
          variant="accent"
          className="flex-1"
        >
          <Sparkles className={building ? "animate-pulse" : ""} /> Build outfit
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={onFile}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <AnimatePresence>
        {outfit && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <p className="text-xs uppercase tracking-wider text-primary-foreground/60">
                    From your wardrobe
                  </p>
                  <button onClick={() => setOutfit(null)} aria-label="Dismiss">
                    <X className="size-4 text-primary-foreground/60" />
                  </button>
                </div>
                <h3 className="mt-1 font-display text-2xl text-primary-foreground">{outfit.title}</h3>
                <ul className="mt-3 space-y-1 text-sm text-primary-foreground/80">
                  {outfit.outerwear && <li>Layer · {outfit.outerwear}</li>}
                  {outfit.top && <li>Top · {outfit.top}</li>}
                  {outfit.bottom && <li>Bottom · {outfit.bottom}</li>}
                  {outfit.shoes && <li>Shoes · {outfit.shoes}</li>}
                </ul>
                <p className="mt-3 text-sm leading-relaxed text-primary-foreground/70">
                  {outfit.rationale}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {uploading && items.length === 0 && <div className="skeleton h-40 w-full rounded-2xl" />}

      <div className="grid grid-cols-2 gap-3">
        <AnimatePresence mode="popLayout">
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
            >
              <Card className="group relative overflow-hidden">
                <div className="aspect-square w-full bg-secondary">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt={item.name} className="size-full object-cover" />
                  ) : (
                    <div className="flex size-full items-center justify-center">
                      <Shirt className="size-8 text-muted-foreground/40" />
                    </div>
                  )}
                </div>
                <CardContent className="p-3">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="mt-0.5 truncate text-xs capitalize text-muted-foreground">
                    {item.category.toLowerCase()}
                    {item.colors.length > 0 && ` · ${item.colors.join(", ")}`}
                  </p>
                </CardContent>
                <button
                  onClick={() => remove(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-background/80 text-muted-foreground opacity-0 backdrop-blur transition-opacity hover:text-destructive group-hover:opacity-100"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
