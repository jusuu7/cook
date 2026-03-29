import type { ElementType, HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type BadgeTone = "primary" | "accent" | "muted" | "success" | "warning" | "danger" | "info";

const toneClassMap: Record<BadgeTone, string> = {
  primary: "border-primary/20 bg-primary-soft text-primary-strong",
  accent: "border-accent/20 bg-accent-soft text-accent",
  muted: "border-line/70 bg-surface-muted text-muted-text",
  success: "border-success/20 bg-success/10 text-success",
  warning: "border-warning/20 bg-warning/10 text-warning",
  danger: "border-danger/20 bg-danger/10 text-danger",
  info: "border-info/20 bg-info/10 text-info",
};

export interface BadgeProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  tone?: BadgeTone;
  href?: string;
  target?: string;
  rel?: string;
}

export function Badge({ as, className, tone = "muted", ...props }: BadgeProps) {
  const Component = as ?? "span";

  return (
    <Component
      className={cn(
        "inline-flex items-center rounded-pill border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em]",
        toneClassMap[tone],
        className,
      )}
      {...props}
    />
  );
}
