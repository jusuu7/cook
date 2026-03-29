import type { ThemeConfig } from "antd";

import type { DesignTokens } from "../tokens/types";

const sharedFontStack = ["PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", "sans-serif"];

export const sharedThemeFoundation: Omit<DesignTokens, "colors"> = {
  typography: {
    brandStack: sharedFontStack,
    bodyStack: sharedFontStack,
    heroSize: "clamp(3rem, 5vw, 5.1rem)",
    titleSize: "clamp(2rem, 3vw, 3.2rem)",
    sectionSize: "clamp(1.45rem, 2vw, 2.05rem)",
    bodySize: "1rem",
    captionSize: "0.875rem",
  },
  spacing: {
    section: "clamp(4rem, 7vw, 6rem)",
    block: "clamp(1.4rem, 2.5vw, 2.1rem)",
    cluster: "clamp(0.75rem, 1.4vw, 1rem)",
    panel: "clamp(1.15rem, 1.8vw, 1.6rem)",
  },
  radius: {
    panel: "30px",
    card: "22px",
    pill: "999px",
  },
  shadow: {
    surface: "0 20px 54px rgba(44, 40, 33, 0.08)",
    floating: "0 24px 72px rgba(44, 40, 33, 0.12)",
    inset: "inset 0 1px 0 rgba(255, 255, 255, 0.8)",
  },
  border: {
    defaultWidth: "1px",
    strongWidth: "2px",
  },
  icon: {
    hero: "1.55rem",
    section: "1rem",
    badge: "0.95rem",
    chip: "0.875rem",
  },
  layout: {
    maxWidth: "1180px",
    wideWidth: "1320px",
    railWidth: "320px",
  },
};

export const sharedAntdStructure: Pick<ThemeConfig, "token" | "components"> = {
  token: {
    borderRadius: 22,
    fontFamily: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif',
    controlHeightLG: 46,
  },
  components: {
    Card: {
      headerBg: "transparent",
    },
    Button: {
      borderRadius: 999,
    },
  },
};
