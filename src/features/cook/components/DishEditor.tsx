import { Plus, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import { Button, InputField, Surface } from "@/design-system";
import { cn } from "@/lib/utils";

import type { DishFormValues } from "../types.ts";

interface DishEditorProps {
  title: string;
  description?: string;
  values: DishFormValues;
  submitLabel: string;
  onFieldChange: (field: keyof DishFormValues, value: string) => void;
  onIngredientChange: (
    group: "requiredIngredients" | "optionalIngredients",
    index: number,
    field: "name" | "grams" | "price",
    value: string,
  ) => void;
  onAddIngredient: (group: "requiredIngredients" | "optionalIngredients") => void;
  onRemoveIngredient: (group: "requiredIngredients" | "optionalIngredients", index: number) => void;
  onReset: () => void;
  onSubmit: () => void;
  footerAction?: ReactNode;
  className?: string;
}

interface IngredientBlockProps {
  title: string;
  description: string;
  group: "requiredIngredients" | "optionalIngredients";
  items: DishFormValues["requiredIngredients"];
  isRequired: boolean;
  onIngredientChange: DishEditorProps["onIngredientChange"];
  onAddIngredient: DishEditorProps["onAddIngredient"];
  onRemoveIngredient: DishEditorProps["onRemoveIngredient"];
}

function IngredientBlock({
  title,
  description,
  group,
  items,
  isRequired,
  onIngredientChange,
  onAddIngredient,
  onRemoveIngredient,
}: IngredientBlockProps) {
  return (
    <Surface className="rounded-card border-dashed" variant="muted" padding="sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1">
          <h4 className="font-semibold text-primary-text">{title}</h4>
          <p className="text-sm text-muted-text">{description}</p>
        </div>
        <Button size="sm" variant="ghost" icon={Plus} onClick={() => onAddIngredient(group)}>
          添加
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        {items.map((ingredient, index) => (
          <div
            key={`${group}-${index}`}
            className="grid gap-3 rounded-card border border-line/60 bg-surface/90 p-3 md:grid-cols-[minmax(0,1.4fr)_140px_140px_auto]"
          >
            <InputField
              label="名称"
              placeholder="例如：鸡胸肉"
              value={ingredient.name}
              onChange={(event) => onIngredientChange(group, index, "name", event.target.value)}
            />
            <InputField
              label="克数"
              type="number"
              min="0"
              placeholder="例如：300"
              suffix="g"
              value={ingredient.grams}
              onChange={(event) => onIngredientChange(group, index, "grams", event.target.value)}
            />
            <InputField
              label={isRequired ? "价格" : "单项价格"}
              type="number"
              min="0"
              step="0.01"
              placeholder={isRequired ? "价格表自动计算" : "例如：6.50"}
              prefix="￥"
              disabled={isRequired}
              value={isRequired ? "" : ingredient.price}
              onChange={(event) => onIngredientChange(group, index, "price", event.target.value)}
            />
            <div className="flex items-end">
              <Button
                size="sm"
                variant="ghost"
                className="w-full border-danger/25 text-danger hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
                icon={Trash2}
                onClick={() => onRemoveIngredient(group, index)}
              >
                移除
              </Button>
            </div>
          </div>
        ))}

        {items.length === 0 ? (
          <div className="rounded-card border border-dashed border-line/70 bg-surface/70 px-4 py-5 text-sm text-muted-text">
            暂无原料，点击右上角“添加”开始录入。
          </div>
        ) : null}
      </div>
    </Surface>
  );
}

export function DishEditor({
  title,
  description,
  values,
  submitLabel,
  onFieldChange,
  onIngredientChange,
  onAddIngredient,
  onRemoveIngredient,
  onReset,
  onSubmit,
  footerAction,
  className,
}: DishEditorProps) {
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
            label="菜名"
            placeholder="例如：宫保鸡丁"
            value={values.name}
            onChange={(event) => onFieldChange("name", event.target.value)}
          />
          <InputField
            label="做饭时间"
            type="number"
            min="0"
            placeholder="例如：30"
            suffix="分钟"
            value={values.cookTime}
            onChange={(event) => onFieldChange("cookTime", event.target.value)}
          />
          <InputField
            label="厌倦度"
            type="number"
            min="0"
            placeholder="例如：7"
            suffix="天"
            value={values.fatigueDays}
            onChange={(event) => onFieldChange("fatigueDays", event.target.value)}
          />
          <div className="rounded-card border border-dashed border-line/70 bg-surface-muted/80 px-4 py-3 text-sm text-muted-text">
            必需原料价格来自“菜价”分区的斤价表；非必需原料按菜品里录入的单项价格计算。
          </div>
        </div>

        <InputField
          label="烹饪流程"
          hint="每行一步，保存后会自动拆成步骤列表。"
          multiline
          rows={6}
          placeholder={"备料\n热锅下油\n出锅装盘"}
          value={values.stepsText}
          onChange={(event) => onFieldChange("stepsText", event.target.value)}
        />

        <div className="space-y-4">
          <IngredientBlock
            title="必需原料"
            description="这里填写克数，价格由“菜价”自动换算。"
            group="requiredIngredients"
            items={values.requiredIngredients}
            isRequired
            onIngredientChange={onIngredientChange}
            onAddIngredient={onAddIngredient}
            onRemoveIngredient={onRemoveIngredient}
          />
          <IngredientBlock
            title="非必需原料"
            description="例如花生米、香菜、调味小料等，可直接录入单项价格。"
            group="optionalIngredients"
            items={values.optionalIngredients}
            isRequired={false}
            onIngredientChange={onIngredientChange}
            onAddIngredient={onAddIngredient}
            onRemoveIngredient={onRemoveIngredient}
          />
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
