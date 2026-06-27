"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { createPortalSession } from "@/server/actions/billing";

export function ManageBillingButton() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function open() {
    setError(null);
    startTransition(async () => {
      const res = await createPortalSession();
      if (res.ok) window.location.href = res.data.url;
      else setError(res.error);
    });
  }

  return (
    <div className="space-y-2">
      <Button onClick={open} disabled={pending} variant="outline" className="w-full">
        {pending ? "Opening…" : "Manage billing"}
      </Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
