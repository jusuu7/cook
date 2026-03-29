import { useEffect, useReducer } from "react";

import { loadCookState, saveCookState } from "../persistence.ts";
import { cookReducer } from "./reducer.ts";

export function useCookState() {
  const [state, dispatch] = useReducer(cookReducer, undefined, loadCookState);

  useEffect(() => {
    saveCookState(state);
  }, [state]);

  return { state, dispatch };
}
