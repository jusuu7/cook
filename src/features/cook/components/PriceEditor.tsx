import type { ReactNode } from "react";

import { Button, InputField, Surface } from "@/design-system";
import { cn } from "@/lib/utils";

import type { PriceFormValues } from "../types.ts";

interface PriceEditorProps {
  title: string;
  description?: string;
  values: PriceFormValues;
  submitLabel: string;
  onFieldChange: (field: keyof PriceFormValues, value: string) => void;
  onReset: () => void;
  onSubmit: () => void;
  footerAction?: ReactNode;
  className?: string;
}

export function PriceEditor({
  title,
  description,
  values,
  submitLabel,
  onFieldChange,
  onReset,
  onSubmit,
  footerAction,
  className,
}: PriceEditorProps) {
  return (
    <Surface className={cn("rounded-panel", className)} padding="md">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <h3 className="font-brand text-2xl text-primary-text">{title}</h3>
            {description ? <p className="max-w-2xl text-sm leading-7 text-muted-text">{description}</p> : null}
          </div>
          <Button variant="ghost" size="sm" onClick={onReset}>
            清空表单
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <InputField
            label="原料名称"
            placeholder="例如：鸡胸肉"
            value={values.name}
            onChange={(event) => onFieldChange("name", event.target.value)}
          />
          <InputField
            label="每斤价格"
            type="number"
            min="0"
            step="0.01"
            prefix="￥"
            suffix="/ 500g"
            placeholder="例如：18.50"
            value={values.pricePer500}
            onChange={(event) => onFieldChange("pricePer500", event.target.value)}
          />
        </div>

        <div className="rounded-card border border-dashed border-line/70 bg-surface-muted/80 px-4 py-3 text-sm text-muted-text">
          填完斤价后，所有使用该原料且标记为“必需原料”的菜品会自动刷新成本估算。
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>{footerAction}</div>
          <Button className="w-full md:w-auto" onClick={onSubmit}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </Surface>
  );
}
