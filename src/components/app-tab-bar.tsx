"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Sparkles, Shirt, CalendarHeart, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/app", label: "Today", icon: Home },
  { href: "/app/style", label: "Style", icon: Sparkles },
  { href: "/app/wardrobe", label: "Wardrobe", icon: Shirt },
  { href: "/app/events", label: "Events", icon: CalendarHeart },
  { href: "/app/chat", label: "Chat", icon: MessageCircle },
];

export function AppTabBar() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="glass mx-auto mb-4 flex max-w-md items-center justify-around rounded-full px-2 py-2 shadow-glass">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = href === "/app" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-medium transition-colors",
                active ? "text-accent" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className={cn("size-5 transition-transform", active && "scale-110")} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
