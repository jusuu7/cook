import { neutralTheme } from "./neutral";
import { rainforestTheme } from "./rainforest";
import type { ThemeName, ThemePreset } from "../tokens/types";

export const themes: Record<ThemeName, ThemePreset> = {
  rainforest: rainforestTheme,
  neutral: neutralTheme,
};

export const themeList = Object.values(themes);

export function isThemeName(value: string): value is ThemeName {
  return value === "rainforest" || value === "neutral";
}

export function resolveTheme(theme: ThemeName | ThemePreset): ThemePreset {
  return typeof theme === "string" ? themes[theme] : theme;
}
