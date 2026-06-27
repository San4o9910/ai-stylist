"use client";

import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      window.location.href = "/login";
    });
  }

  return (
    <Button onClick={signOut} disabled={pending} variant="ghost" className="w-full text-muted-foreground">
      <LogOut /> {pending ? "Signing out…" : "Sign out"}
    </Button>
  );
}
