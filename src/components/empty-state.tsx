import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-secondary">
          <Icon className="size-6 text-accent" />
        </div>
        <h3 className="text-xl">{title}</h3>
        <p className="max-w-xs text-sm text-muted-foreground">{body}</p>
        {action}
      </CardContent>
    </Card>
  );
}
