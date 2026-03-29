import { ConfigProvider } from "antd";
import { useMemo, type PropsWithChildren } from "react";

import { DesignSystemContext, type DesignSystemContextValue } from "./context";
import { createThemeStyle } from "../tokens/cssVariables";
import type { ThemeName, ThemePreset } from "../tokens/types";
import { resolveTheme, themeList } from "../themes";

interface DesignSystemProviderProps extends PropsWithChildren {
  theme: ThemeName | ThemePreset;
  onThemeChange?: (theme: ThemeName) => void;
}

export function DesignSystemProvider({
  theme,
  onThemeChange,
  children,
}: DesignSystemProviderProps) {
  const preset = useMemo(() => resolveTheme(theme), [theme]);
  const style = useMemo(() => createThemeStyle(preset), [preset]);

  const value = useMemo<DesignSystemContextValue>(
    () => ({
      themeName: preset.name,
      preset,
      themes: themeList,
      setTheme: onThemeChange,
    }),
    [onThemeChange, preset],
  );

  return (
    <DesignSystemContext.Provider value={value}>
      <ConfigProvider theme={preset.antdToken}>
        <div className="app-shell min-h-screen bg-canvas text-primary-text" data-theme={preset.name} style={style}>
          {children}
        </div>
      </ConfigProvider>
    </DesignSystemContext.Provider>
  );
}
