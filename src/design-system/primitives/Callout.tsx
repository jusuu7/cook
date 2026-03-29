import type { HTMLAttributes, ReactNode } from "react";
import { AlertTriangle, CheckCircle2, CircleAlert, Info } from "lucide-react";

import { cn } from "@/lib/utils";
import { type BadgeTone } from "./Badge";
import { Surface } from "./Surface";

type CalloutTone = Extract<BadgeTone, "info" | "warning" | "danger" | "success"> | "primary";

const toneIconMap = {
  primary: Info,
  info: Info,
  warning: AlertTriangle,
  danger: CircleAlert,
  success: CheckCircle2,
};

const toneClassMap: Record<CalloutTone, string> = {
  primary: "border-primary/20 bg-primary-soft/75 text-primary-strong",
  info: "border-info/20 bg-info/10 text-info",
  warning: "border-warning/20 bg-warning/10 text-warning",
  danger: "border-danger/20 bg-danger/10 text-danger",
  success: "border-success/20 bg-success/10 text-success",
};

export interface CalloutProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  tone?: CalloutTone;
  actions?: ReactNode;
}

export function Callout({
  className,
  title,
  description,
  tone = "primary",
  actions,
  children,
  ...props
}: CalloutProps) {
  const Icon = toneIconMap[tone];

  return (
    <Surface className={cn("rounded-card border-dashed", toneClassMap[tone], className)} padding="sm" {...props}>
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex gap-3">
          <div className="mt-0.5">
            <Icon className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">{title}</h3>
            {description ? <p className="text-sm leading-7">{description}</p> : null}
            {children}
          </div>
        </div>
        {actions}
      </div>
    </Surface>
  );
}
