import { useDesignSystemContext } from "./context";

export function useDesignTheme() {
  const { preset, setTheme, themeName, themes } = useDesignSystemContext();

  return {
    preset,
    setTheme,
    themeName,
    themes,
  };
}
