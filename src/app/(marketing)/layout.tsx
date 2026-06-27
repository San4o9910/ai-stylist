import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="glass rounded-full px-4 py-1.5">
            <Wordmark />
          </Link>
          <nav className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">Get started</Link>
            </Button>
          </nav>
        </div>
      </header>
      {children}
      <footer className="container border-t border-border/60 py-10 text-sm text-muted-foreground">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
          <Wordmark className="text-base" />
          <p>© {new Date().getFullYear()} Atelier. Your style, considered.</p>
        </div>
      </footer>
    </div>
  );
}
