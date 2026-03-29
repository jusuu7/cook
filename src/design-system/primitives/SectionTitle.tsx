import type { HTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge, type BadgeTone } from "./Badge";
import { IconBadge } from "./IconBadge";

export interface SectionTitleProps extends HTMLAttributes<HTMLDivElement> {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  tone?: BadgeTone;
  align?: "left" | "center";
  actions?: ReactNode;
}

export function SectionTitle({
  className,
  eyebrow,
  title,
  subtitle,
  icon,
  tone = "primary",
  align = "left",
  actions,
  ...props
}: SectionTitleProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-5 md:flex-row md:items-end md:justify-between",
        centered ? "text-center md:flex-col md:items-center" : "",
        className,
      )}
      {...props}
    >
      <div className={cn("flex max-w-3xl gap-4", centered ? "flex-col items-center" : "items-start")}>
        {icon ? <IconBadge icon={icon} size="lg" tone={tone} /> : null}
        <div className={cn("space-y-3", centered ? "items-center" : "")}>
          {eyebrow ? <Badge tone={tone}>{eyebrow}</Badge> : null}
          <div className="space-y-2">
            <h2 className="font-brand text-title text-primary-text">{title}</h2>
            {subtitle ? <p className="max-w-2xl text-body text-muted-text">{subtitle}</p> : null}
          </div>
        </div>
      </div>
      {actions ? <div className={cn(centered ? "flex justify-center" : "flex justify-start md:justify-end")}>{actions}</div> : null}
    </div>
  );
}
