import type { CookState, CookTab } from "./types.ts";

export const STORAGE_KEY = "cook_app_v1";

export const EMPTY_COOK_STATE: CookState = {
  dishes: [],
  logs: [],
  prices: [],
};

export const COOK_TABS: CookTab[] = ["today", "dishes", "plan", "prices", "settings"];

export function isCookTab(value: string | null | undefined): value is CookTab {
  return value === "today" || value === "dishes" || value === "plan" || value === "prices" || value === "settings";
}
