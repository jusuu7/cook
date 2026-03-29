import type { ElementType, HTMLAttributes, PropsWithChildren } from "react";

import { cn } from "@/lib/utils";

type SurfaceVariant = "default" | "muted" | "accent" | "elevated";
type SurfacePadding = "none" | "sm" | "md" | "lg";

const variantClassMap: Record<SurfaceVariant, string> = {
  default: "border-line/70 bg-surface shadow-surface",
  muted: "border-line/50 bg-surface-muted shadow-surface",
  accent: "border-primary/15 bg-primary-soft/60 shadow-surface",
  elevated: "border-line/70 bg-surface shadow-floating",
};

const paddingClassMap: Record<SurfacePadding, string> = {
  none: "",
  sm: "p-4 md:p-5",
  md: "p-5 md:p-6",
  lg: "p-6 md:p-8",
};

export interface SurfaceProps extends PropsWithChildren, HTMLAttributes<HTMLElement> {
  as?: ElementType;
  variant?: SurfaceVariant;
  padding?: SurfacePadding;
  href?: string;
  target?: string;
  rel?: string;
}

export function Surface({
  as,
  className,
  children,
  variant = "default",
  padding = "md",
  ...props
}: SurfaceProps) {
  const Component = as ?? "section";

  return (
    <Component
      className={cn(
        "theme-card rounded-panel border backdrop-blur-sm",
        variantClassMap[variant],
        paddingClassMap[padding],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export const Card = Surface;
