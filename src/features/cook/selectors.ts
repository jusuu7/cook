import { addDays, daysBetween, parseDateString } from "./formatters.ts";
import { normalizeName } from "./importers.ts";
import type {
  CookState,
  Dish,
  MealLog,
  PlannedDish,
  Price,
  PriceMap,
  RecommendationResult,
  ResolvedIngredient,
} from "./types.ts";

const collator = new Intl.Collator("zh-CN");

export function buildPriceMap(prices: Price[]) {
  return prices.reduce<PriceMap>((map, price) => {
    const key = normalizeName(price.name);
    if (!key) return map;
    map[key] = price;
    return map;
  }, {});
}

export function getPricePer500(name: string, priceMap: PriceMap) {
  const key = normalizeName(name);
  if (!key || !priceMap[key]) return 0;
  return Number(priceMap[key].pricePer500 || 0);
}

export function ingredientCost(ingredient: Dish["ingredients"][number], priceMap: PriceMap) {
  if (ingredient.required) {
    const pricePer500 = getPricePer500(ingredient.name, priceMap);
    const grams = Number(ingredient.grams || 0);
    if (!pricePer500 || !grams) return 0;
    return (pricePer500 * grams) / 500;
  }

  return Number(ingredient.price || 0);
}

export function ingredientPriceLabel(ingredient: Dish["ingredients"][number], priceMap: PriceMap) {
  if (ingredient.required) {
    const pricePer500 = getPricePer500(ingredient.name, priceMap);
    const grams = Number(ingredient.grams || 0);
    if (!pricePer500 || !grams) return "未设置";
    return `￥${((pricePer500 * grams) / 500).toFixed(2)}`;
  }

  if (!ingredient.price) return "";
  return `￥${Number(ingredient.price).toFixed(2)}`;
}

export function totalDishCost(dish: Dish, priceMap: PriceMap) {
  return dish.ingredients.reduce((sum, ingredient) => sum + ingredientCost(ingredient, priceMap), 0);
}

export function resolveDishIngredients(dish: Dish, priceMap: PriceMap) {
  return dish.ingredients.map((ingredient) => ({
    ...ingredient,
    cost: ingredientCost(ingredient, priceMap),
    priceLabel: ingredientPriceLabel(ingredient, priceMap),
  })) satisfies ResolvedIngredient[];
}

export function buildLastEatenMap(logs: MealLog[]) {
  return logs.reduce<Record<string, string>>((map, log) => {
    log.dishIds.forEach((dishId) => {
      if (!map[dishId] || log.date > map[dishId]) {
        map[dishId] = log.date;
      }
    });
    return map;
  }, {});
}

export function getDaysSinceLastCooked(dishId: string, dateStr: string, lastMap: Record<string, string>) {
  const lastDate = lastMap[dishId];
  if (!lastDate) return null;
  return daysBetween(parseDateString(lastDate), parseDateString(dateStr));
}

export function cooldownRemaining(dish: Dish, dateStr: string, lastMap: Record<string, string>) {
  const last = lastMap[dish.id];
  const fatigueDays = Number(dish.fatigueDays || 0);

  if (!last || fatigueDays === 0) return 0;

  const daysSince = daysBetween(parseDateString(last), parseDateString(dateStr));
  return Math.max(0, fatigueDays - daysSince);
}

export function getRecommendation(state: CookState, dateStr: string) {
  if (!state.dishes.length) return null;

  const lastMap = buildLastEatenMap(state.logs);
  const candidates = state.dishes.map((dish) => {
    const remaining = cooldownRemaining(dish, dateStr, lastMap);
    return {
      dish,
      remaining,
      last: lastMap[dish.id] || "0000-00-00",
    } satisfies RecommendationResult;
  });

  candidates.sort((a, b) => {
    if (a.remaining !== b.remaining) return a.remaining - b.remaining;
    return a.last.localeCompare(b.last);
  });

  return candidates[0];
}

export function getLogForDate(logs: MealLog[], dateStr: string) {
  return logs.find((log) => log.date === dateStr);
}

export function generatePlan(state: CookState, startDate: string, days: number) {
  if (!state.dishes.length) return [] as PlannedDish[];

  const virtualLogs = state.logs.map((log) => ({ ...log, dishIds: [...log.dishIds] }));
  const plan: PlannedDish[] = [];

  for (let dayIndex = 0; dayIndex < days; dayIndex += 1) {
    const dateStr = addDays(startDate, dayIndex);
    const lastMap = buildLastEatenMap(virtualLogs);
    const candidates = state.dishes.map((dish) => ({
      dish,
      remaining: cooldownRemaining(dish, dateStr, lastMap),
      last: lastMap[dish.id] || "0000-00-00",
    }));

    candidates.sort((a, b) => {
      if (a.remaining !== b.remaining) return a.remaining - b.remaining;
      return a.last.localeCompare(b.last);
    });

    const picked = candidates[0];
    plan.push({ ...picked, date: dateStr });

    let log = virtualLogs.find((item) => item.date === dateStr);
    if (!log) {
      log = { date: dateStr, dishIds: [] };
      virtualLogs.push(log);
    }
    if (!log.dishIds.includes(picked.dish.id)) {
      log.dishIds.push(picked.dish.id);
    }
  }

  return plan;
}

export function sortDishes(dishes: Dish[]) {
  return [...dishes].sort((a, b) => collator.compare(a.name, b.name));
}

export function sortPrices(prices: Price[]) {
  return [...prices].sort((a, b) => collator.compare(a.name, b.name));
}
