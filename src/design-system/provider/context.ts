import { createContext, useContext } from "react";

import type { ThemeName, ThemePreset } from "../tokens/types";

export interface DesignSystemContextValue {
  themeName: ThemeName;
  preset: ThemePreset;
  themes: ThemePreset[];
  setTheme?: (theme: ThemeName) => void;
}

export const DesignSystemContext = createContext<DesignSystemContextValue | null>(null);

export function useDesignSystemContext() {
  const context = useContext(DesignSystemContext);

  if (!context) {
    throw new Error("useDesignSystemContext 必须在 DesignSystemProvider 内部使用");
  }

  return context;
}
