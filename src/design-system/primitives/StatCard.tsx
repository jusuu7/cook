import type { HTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";
import { TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils";
import { IconBadge } from "./IconBadge";
import { Surface } from "./Surface";

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string;
  detail?: string;
  trend?: string;
  icon?: LucideIcon;
}

export function StatCard({
  className,
  label,
  value,
  detail,
  trend,
  icon = TrendingUp,
  ...props
}: StatCardProps) {
  return (
    <Surface className={cn("h-full rounded-card", className)} padding="sm" {...props}>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-text">{label}</p>
          <div className="space-y-1">
            <h3 className="font-brand text-3xl text-primary-text">{value}</h3>
            {detail ? <p className="text-sm text-soft-text">{detail}</p> : null}
          </div>
        </div>
        <IconBadge icon={icon} size="sm" tone="primary" />
      </div>
      {trend ? <p className="mt-4 text-sm font-medium text-primary">{trend}</p> : null}
    </Surface>
  );
}
