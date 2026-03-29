import type { HTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { Surface } from "./Surface";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  icon?: LucideIcon;
  actions?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  className,
  title,
  description,
  icon: Icon = Inbox,
  actions,
  compact = false,
  ...props
}: EmptyStateProps) {
  return (
    <Surface
      className={cn(
        "flex flex-col items-start gap-4 border-dashed",
        compact ? "rounded-card" : "rounded-panel",
        className,
      )}
      variant="muted"
      {...props}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-pill bg-primary-soft text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div className="space-y-2">
        <h3 className="font-brand text-xl text-primary-text">{title}</h3>
        <p className="max-w-xl text-sm leading-7 text-muted-text">{description}</p>
      </div>
      {actions ?? <Button variant="secondary">立即创建</Button>}
    </Surface>
  );
}
