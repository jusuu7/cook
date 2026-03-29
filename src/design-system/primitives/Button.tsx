import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "accent" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantClassMap: Record<ButtonVariant, string> = {
  primary:
    "border-primary/60 bg-primary text-inverse hover:border-primary-strong hover:bg-primary-strong",
  secondary:
    "border-primary/20 bg-primary-soft text-primary-strong hover:border-primary/35 hover:bg-primary-soft/80",
  accent:
    "border-accent/60 bg-accent text-inverse hover:border-accent hover:bg-accent/90",
  ghost:
    "border-line/70 bg-surface/75 text-primary-text hover:border-primary/35 hover:bg-surface-muted/90 hover:text-primary-strong",
};

const sizeClassMap: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-sm",
  md: "px-5 py-3 text-sm md:text-base",
  lg: "px-6 py-3.5 text-base md:text-lg",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  children: ReactNode;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "left",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-pill border font-semibold shadow-surface transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50",
        variantClassMap[variant],
        sizeClassMap[size],
        className,
      )}
      type={type}
      {...props}
    >
      {Icon && iconPosition === "left" ? <Icon className="h-4 w-4 md:h-[18px] md:w-[18px]" /> : null}
      <span>{children}</span>
      {Icon && iconPosition === "right" ? <Icon className="h-4 w-4 md:h-[18px] md:w-[18px]" /> : null}
    </button>
  );
}
