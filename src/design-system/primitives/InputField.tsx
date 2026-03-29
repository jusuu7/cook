import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type NativeInputProps = InputHTMLAttributes<HTMLInputElement> &
  TextareaHTMLAttributes<HTMLTextAreaElement>;

export interface InputFieldProps extends NativeInputProps {
  label?: string;
  hint?: string;
  icon?: LucideIcon;
  multiline?: boolean;
  rows?: number;
  prefix?: ReactNode;
  suffix?: ReactNode;
  inputClassName?: string;
}

export function InputField({
  className,
  inputClassName,
  label,
  hint,
  icon: Icon,
  multiline = false,
  rows = 4,
  prefix,
  suffix,
  ...props
}: InputFieldProps) {
  const sharedFieldClassName = cn(
    "w-full rounded-card border border-line/70 bg-surface px-4 py-3 text-sm text-primary-text shadow-inset placeholder:text-soft-text focus:border-primary/35 focus:outline-none focus:ring-2 focus:ring-primary/15",
    Icon || prefix ? "pl-11" : "",
    suffix ? "pr-11" : "",
    multiline ? "min-h-[140px] resize-y" : "h-12",
    inputClassName,
  );

  return (
    <label className={cn("block space-y-2", className)}>
      {label ? <span className="text-sm font-semibold text-primary-text">{label}</span> : null}
      {hint ? <p className="text-sm text-muted-text">{hint}</p> : null}
      <span className="relative block">
        {Icon ? <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-text" /> : null}
        {prefix ? <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-soft-text">{prefix}</span> : null}
        {multiline ? (
          <textarea className={sharedFieldClassName} rows={rows} {...props} />
        ) : (
          <input className={sharedFieldClassName} {...props} />
        )}
        {suffix ? <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-soft-text">{suffix}</span> : null}
      </span>
    </label>
  );
}
