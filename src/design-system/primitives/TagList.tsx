import { cn } from "@/lib/utils";
import { Badge, type BadgeTone } from "./Badge";

type TagItem = string | { label: string; tone?: BadgeTone };

export interface TagListProps {
  items: TagItem[];
  className?: string;
  defaultTone?: BadgeTone;
}

export function TagList({ items, className, defaultTone = "muted" }: TagListProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item) => {
        const resolved = typeof item === "string" ? { label: item, tone: defaultTone } : { tone: defaultTone, ...item };

        return (
          <Badge key={resolved.label} tone={resolved.tone}>
            {resolved.label}
          </Badge>
        );
      })}
    </div>
  );
}
