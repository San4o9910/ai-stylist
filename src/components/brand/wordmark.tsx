import { cn } from "@/lib/utils";

/** Editorial wordmark — serif, wide tracking. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-lg tracking-[0.04em]", className)}>
      Atelier
    </span>
  );
}
