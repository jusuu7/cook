import { EMPTY_COOK_STATE } from "./constants.ts";
import type { CookState, Dish, Ingredient, MealLog, Price } from "./types.ts";

export function uid(prefix = "d") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeName(name: string) {
  return name.trim().toLowerCase();
}

function sanitizeSteps(rawSteps: unknown) {
  if (Array.isArray(rawSteps)) {
    return rawSteps
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          const record = item as Record<string, unknown>;
          const name = String(record.name || record.title || "").trim();
          const actions = Array.isArray(record.actions)
            ? record.actions.map((action) => String(action || "").trim()).filter(Boolean)
            : [];
          if (name && actions.length) return `${name}：${actions.join("；")}`;
          if (name) return name;
        }
        return String(item || "").trim();
      })
      .filter(Boolean);
  }

  if (typeof rawSteps === "string") {
    return rawSteps.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  }

  return [];
}

function extractGramsFromText(text: unknown) {
  const value = String(text || "");
  const match = value.match(/(\d+(?:\.\d+)?)\s*(kg|KG|千克|斤|g|G|克)?/);
  if (!match) return 0;

  const amount = Number(match[1]) || 0;
  const unit = (match[2] || "").toLowerCase();

  if (unit === "kg" || unit === "千克") return amount * 1000;
  if (unit === "斤") return amount * 500;
  return amount;
}

function objectToIngredients(rawObject: unknown, required: boolean) {
  if (!rawObject || typeof rawObject !== "object" || Array.isArray(rawObject)) return [];

  return Object.entries(rawObject).map(([name, value]) => {
    const trimmedName = String(name || "").trim();
    if (!trimmedName) return null;

    return {
      name: trimmedName,
      grams: extractGramsFromText(value),
      price: 0,
      required,
    } satisfies Ingredient;
  }).filter((item): item is Ingredient => Boolean(item));
}

function sanitizeIngredient(rawIngredient: unknown, fallbackRequired: boolean) {
  let source = rawIngredient;
  if (typeof source === "string") {
    source = { name: source };
  }

  if (!source || typeof source !== "object") return null;
  const record = source as Record<string, unknown>;
  const name = String(record.name || record.ingredient || record.material || "").trim();
  if (!name) return null;

  const required = typeof record.required === "boolean" ? record.required : Boolean(fallbackRequired);
  const grams = Number(record.grams ?? record.weight ?? record.weight_g ?? record.amount ?? 0) || 0;
  const price = Number(record.price ?? 0) || 0;

  return {
    name,
    grams,
    price: required ? 0 : price,
    required,
  } satisfies Ingredient;
}

function collectImportIngredients(rawDish: Record<string, unknown>) {
  const ingredients: Ingredient[] = [];

  if (Array.isArray(rawDish.ingredients)) {
    rawDish.ingredients.forEach((item) => {
      const ingredient = sanitizeIngredient(item, true);
      if (ingredient) ingredients.push(ingredient);
    });
  }

  if (Array.isArray(rawDish.requiredIngredients)) {
    rawDish.requiredIngredients.forEach((item) => {
      const ingredient = sanitizeIngredient(item, true);
      if (ingredient) ingredients.push(ingredient);
    });
  }

  if (Array.isArray(rawDish.optionalIngredients)) {
    rawDish.optionalIngredients.forEach((item) => {
      const ingredient = sanitizeIngredient(item, false);
      if (ingredient) ingredients.push(ingredient);
    });
  }

  if (!Array.isArray(rawDish.ingredients) && rawDish.ingredients && typeof rawDish.ingredients === "object") {
    ingredients.push(...objectToIngredients(rawDish.ingredients, true));
  }

  if (rawDish["原料"] && typeof rawDish["原料"] === "object") {
    ingredients.push(...objectToIngredients(rawDish["原料"], true));
  }

  if (rawDish["必需品原料"] && typeof rawDish["必需品原料"] === "object") {
    ingredients.push(...objectToIngredients(rawDish["必需品原料"], true));
  }

  if (rawDish["非必需品原料"] && typeof rawDish["非必需品原料"] === "object") {
    ingredients.push(...objectToIngredients(rawDish["非必需品原料"], false));
  }

  return ingredients;
}

export function sanitizeDish(rawDish: unknown, fallbackId?: string): Dish | null {
  if (!rawDish || typeof rawDish !== "object") return null;

  const record = rawDish as Record<string, unknown>;
  const name = String(
    record.name ||
      record.dishName ||
      record.dish_name ||
      record["菜名"] ||
      record["菜品名"] ||
      "",
  ).trim();

  if (!name) return null;

  const rawSteps =
    record.steps ??
    record.process ??
    record.instructions ??
    record["流程"] ??
    record["烹饪流程"] ??
    record["做菜流程"];
  const steps = sanitizeSteps(rawSteps);
  const cookTimeFromSteps = Array.isArray(rawSteps)
    ? rawSteps.reduce((sum, item) => {
        if (!item || typeof item !== "object") return sum;
        const step = item as Record<string, unknown>;
        return sum + (Number(step.cook_time_minutes ?? step.cookTime ?? 0) || 0);
      }, 0)
    : 0;

  return {
    id: String(record.id || fallbackId || uid("d")).trim(),
    name,
    cookTime: Number(record.cookTime ?? record.time ?? record["做饭时间"] ?? cookTimeFromSteps) || 0,
    fatigueDays: Number(record.fatigueDays ?? record.fatigue ?? record["厌倦度"] ?? 0) || 0,
    steps,
    ingredients: collectImportIngredients(record),
  };
}

function convertUnknownSingleDish(rawObject: Record<string, unknown>, existingDishCount: number) {
  const entries = Object.entries(rawObject);
  if (!entries.length) return null;

  const stringEntry = entries.find(([, value]) => typeof value === "string" && String(value).trim());
  const objectEntry = entries.find(([, value]) => value && typeof value === "object" && !Array.isArray(value));
  const arrayEntry = entries.find(([, value]) => Array.isArray(value));

  return {
    id: uid("d"),
    name: stringEntry ? String(stringEntry[1]).trim() : `导入菜品${existingDishCount + 1}`,
    cookTime: 0,
    fatigueDays: 0,
    steps: arrayEntry ? sanitizeSteps(arrayEntry[1]) : [],
    ingredients: objectEntry ? objectToIngredients(objectEntry[1], true) : [],
  } satisfies Dish;
}

function normalizeDishImportPayload(payload: unknown, existingDishCount: number) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;
  if (Array.isArray(record.dishes)) return record.dishes;

  const knownSingleDish =
    record.name ||
    record.dishName ||
    record.dish_name ||
    record["菜名"] ||
    record.ingredients ||
    record["原料"] ||
    record.steps ||
    record["流程"] ||
    record["烹饪流程"] ||
    record["做菜流程"];
  if (knownSingleDish) return [record];

  const converted = convertUnknownSingleDish(record, existingDishCount);
  return converted ? [converted] : null;
}

export function parseJsonText(rawText: string) {
  const text = String(rawText || "").replace(/^\uFEFF/, "");

  try {
    return JSON.parse(text);
  } catch {
    let repaired = text
      .replace(/\?:\s*"/g, "?\": \"")
      .replace(/:\s*"([^"\r\n]*?)\?,\s*$/gm, ': "$1?",')
      .replace(/:\s*"([^"\r\n]*?)\?,\s*(")/g, ': "$1?", $2')
      .replace(/"name"\s*:\s*"([^"\r\n]*?)\?,\s*("weight_g"\s*:)/g, '"name": "$1?", $2')
      .replace(/"name"\s*:\s*"([^"\r\n]*?)\?,\s*("weight"\s*:)/g, '"name": "$1?", $2')
      .replace(/,\s*([}\]])/g, "$1");

    repaired = repaired
      .split(/\r?\n/)
      .map((line) => {
        const quoteCount = (line.match(/"/g) || []).length;
        if (quoteCount % 2 === 0) return line;
        if (line.trim().endsWith(",")) return line.replace(/,\s*$/, "\",");
        return `${line}"`;
      })
      .join("\n");

    return JSON.parse(repaired);
  }
}

export function prepareDishImport(payload: unknown, existingDishCount = 0) {
  const rawList = normalizeDishImportPayload(payload, existingDishCount);
  if (!rawList) {
    return { dishes: [], skippedCount: 0 };
  }

  let skippedCount = 0;
  const dishes = rawList
    .map((item) => {
      const dish = sanitizeDish(item);
      if (!dish) skippedCount += 1;
      return dish;
    })
    .filter((dish): dish is Dish => Boolean(dish));

  return { dishes, skippedCount };
}

export function sanitizePriceEntry(rawPrice: unknown, fallbackId?: string): Price | null {
  if (!rawPrice || typeof rawPrice !== "object") return null;

  const record = rawPrice as Record<string, unknown>;
  const name = String(
    record.name ||
      record.ingredient ||
      record.material ||
      record["原料"] ||
      record["名称"] ||
      "",
  ).trim();
  if (!name) return null;

  return {
    id: String(record.id || fallbackId || uid("p")).trim(),
    name,
    pricePer500:
      Number(record.pricePer500 ?? record.price_per_500g ?? record.price ?? record["每斤价格"] ?? record["价格"] ?? 0) || 0,
  };
}

export function preparePriceImport(payload: unknown) {
  const rawList = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && Array.isArray((payload as Record<string, unknown>).prices)
      ? ((payload as Record<string, unknown>).prices as unknown[])
      : null;

  if (!rawList) {
    return { prices: [], skippedCount: 0 };
  }

  let skippedCount = 0;
  const prices = rawList
    .map((item) => {
      const price = sanitizePriceEntry(item);
      if (!price) skippedCount += 1;
      return price;
    })
    .filter((item): item is Price => Boolean(item));

  return { prices, skippedCount };
}

function sanitizeMealLog(rawLog: unknown): MealLog | null {
  if (!rawLog || typeof rawLog !== "object") return null;

  const record = rawLog as Record<string, unknown>;
  const date = String(record.date || record["日期"] || "").trim();
  if (!date) return null;

  const rawDishIds = Array.isArray(record.dishIds)
    ? record.dishIds
    : Array.isArray(record.dishes)
      ? record.dishes
      : Array.isArray(record["菜品IDs"])
        ? (record["菜品IDs"] as unknown[])
        : [];

  const dishIds = rawDishIds.map((item) => String(item || "").trim()).filter(Boolean);
  if (!dishIds.length) return null;

  return { date, dishIds };
}

export function normalizeCookState(payload: unknown): CookState {
  if (!payload || typeof payload !== "object") {
    return { ...EMPTY_COOK_STATE };
  }

  const record = payload as Record<string, unknown>;
  const dishes = Array.isArray(record.dishes)
    ? record.dishes.map((item) => sanitizeDish(item)).filter((item): item is Dish => Boolean(item))
    : [];
  const logs = Array.isArray(record.logs)
    ? record.logs.map((item) => sanitizeMealLog(item)).filter((item): item is MealLog => Boolean(item))
    : [];
  const prices = Array.isArray(record.prices)
    ? record.prices.map((item) => sanitizePriceEntry(item)).filter((item): item is Price => Boolean(item))
    : [];

  return { dishes, logs, prices };
}

export function normalizeFullBackupPayload(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;

  const record = payload as Record<string, unknown>;
  const hasKnownKeys =
    Array.isArray(record.dishes) || Array.isArray(record.logs) || Array.isArray(record.prices);

  return hasKnownKeys ? normalizeCookState(record) : null;
}
