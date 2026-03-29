import { EMPTY_COOK_STATE, STORAGE_KEY } from "./constants.ts";
import { normalizeCookState } from "./importers.ts";
import type { CookState } from "./types.ts";

export function loadCookState(): CookState {
  if (typeof window === "undefined") {
    return { ...EMPTY_COOK_STATE };
  }

  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    if (!rawValue) return { ...EMPTY_COOK_STATE };
    return normalizeCookState(JSON.parse(rawValue));
  } catch {
    return { ...EMPTY_COOK_STATE };
  }
}

export function saveCookState(state: CookState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      dishes: state.dishes,
      logs: state.logs,
      prices: state.prices,
    }),
  );
}
