import { normalizeName } from "../importers.ts";
import type { CookState, Dish, MealLog, Price } from "../types.ts";

export type CookAction =
  | { type: "dish/upsert"; dish: Dish }
  | { type: "dish/delete"; dishId: string }
  | { type: "log/add-dish"; date: string; dishId: string }
  | { type: "log/remove-dish"; date: string; dishId: string }
  | { type: "price/upsert"; price: Price }
  | { type: "price/delete"; priceId: string }
  | { type: "state/replace"; state: CookState }
  | { type: "state/merge-dishes"; dishes: Dish[] }
  | { type: "state/merge-prices"; prices: Price[] }
  | { type: "state/clear" };

function mergeDishes(current: Dish[], incoming: Dish[]) {
  const next = [...current];

  incoming.forEach((dish) => {
    let index = next.findIndex((item) => item.id === dish.id);
    if (index < 0) {
      index = next.findIndex((item) => normalizeName(item.name) === normalizeName(dish.name));
    }

    if (index >= 0) {
      const existing = next[index];
      next[index] = { ...existing, ...dish, id: existing.id || dish.id };
      return;
    }

    next.push(dish);
  });

  return next;
}

function mergePrices(current: Price[], incoming: Price[]) {
  const next = [...current];

  incoming.forEach((price) => {
    let index = next.findIndex((item) => item.id === price.id);
    if (index < 0) {
      index = next.findIndex((item) => normalizeName(item.name) === normalizeName(price.name));
    }

    if (index >= 0) {
      const existing = next[index];
      next[index] = { ...existing, ...price, id: existing.id || price.id };
      return;
    }

    next.push(price);
  });

  return next;
}

function cleanupLogs(logs: MealLog[]) {
  return logs.filter((log) => log.dishIds.length > 0);
}

export function cookReducer(state: CookState, action: CookAction): CookState {
  switch (action.type) {
    case "dish/upsert":
      return {
        ...state,
        dishes: mergeDishes(state.dishes, [action.dish]),
      };
    case "dish/delete":
      return {
        ...state,
        dishes: state.dishes.filter((dish) => dish.id !== action.dishId),
        logs: cleanupLogs(
          state.logs.map((log) => ({
            ...log,
            dishIds: log.dishIds.filter((dishId) => dishId !== action.dishId),
          })),
        ),
      };
    case "log/add-dish": {
      const existing = state.logs.find((log) => log.date === action.date);
      if (!existing) {
        return {
          ...state,
          logs: [...state.logs, { date: action.date, dishIds: [action.dishId] }],
        };
      }

      if (existing.dishIds.includes(action.dishId)) return state;

      return {
        ...state,
        logs: state.logs.map((log) =>
          log.date === action.date ? { ...log, dishIds: [...log.dishIds, action.dishId] } : log,
        ),
      };
    }
    case "log/remove-dish":
      return {
        ...state,
        logs: cleanupLogs(
          state.logs.map((log) =>
            log.date === action.date
              ? { ...log, dishIds: log.dishIds.filter((dishId) => dishId !== action.dishId) }
              : log,
          ),
        ),
      };
    case "price/upsert":
      return {
        ...state,
        prices: mergePrices(state.prices, [action.price]),
      };
    case "price/delete":
      return {
        ...state,
        prices: state.prices.filter((price) => price.id !== action.priceId),
      };
    case "state/replace":
      return action.state;
    case "state/merge-dishes":
      return {
        ...state,
        dishes: mergeDishes(state.dishes, action.dishes),
      };
    case "state/merge-prices":
      return {
        ...state,
        prices: mergePrices(state.prices, action.prices),
      };
    case "state/clear":
      return {
        dishes: [],
        logs: [],
        prices: [],
      };
    default:
      return state;
  }
}
