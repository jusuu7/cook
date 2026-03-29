import type { HTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { BadgeTone } from "./Badge";

type IconBadgeSize = "sm" | "md" | "lg";

const toneClassMap: Record<BadgeTone, string> = {
  primary: "bg-primary text-inverse",
  accent: "bg-accent text-inverse",
  muted: "bg-surface-muted text-primary-text",
  success: "bg-success text-inverse",
  warning: "bg-warning text-inverse",
  danger: "bg-danger text-inverse",
  info: "bg-info text-inverse",
};

const sizeClassMap: Record<IconBadgeSize, string> = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-14 w-14",
};

const iconSizeMap: Record<IconBadgeSize, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

export interface IconBadgeProps extends HTMLAttributes<HTMLDivElement> {
  icon: LucideIcon;
  tone?: BadgeTone;
  size?: IconBadgeSize;
}

export function IconBadge({
  className,
  icon: Icon,
  tone = "primary",
  size = "md",
  ...props
}: IconBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-pill shadow-surface",
        toneClassMap[tone],
        sizeClassMap[size],
        className,
      )}
      {...props}
    >
      <Icon className={iconSizeMap[size]} />
    </div>
  );
}
