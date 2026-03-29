import type { ThemePreset } from "../tokens/types";
import { hexToRgbTriplet } from "../tokens/color";
import { sharedAntdStructure, sharedThemeFoundation } from "./shared";

export const rainforestTheme: ThemePreset = {
  name: "rainforest",
  label: "雨林灵感",
  description: "更有个人品牌感的明亮主题，适合工具首页、个人项目和带故事感的内容页面。",
  tokens: {
    colors: {
      canvas: hexToRgbTriplet("#F1F8E9"),
      surface: hexToRgbTriplet("#FFFFFF"),
      surfaceMuted: hexToRgbTriplet("#F7FBF3"),
      surfaceStrong: hexToRgbTriplet("#E4EEDC"),
      line: hexToRgbTriplet("#D7CCC8"),
      lineStrong: hexToRgbTriplet("#BCAAA4"),
      primary: hexToRgbTriplet("#4CAF50"),
      primarySoft: hexToRgbTriplet("#81C784"),
      primaryStrong: hexToRgbTriplet("#388E3C"),
      accent: hexToRgbTriplet("#FF7043"),
      accentSoft: hexToRgbTriplet("#FFE4DB"),
      success: hexToRgbTriplet("#66BB6A"),
      warning: hexToRgbTriplet("#FFCA28"),
      danger: hexToRgbTriplet("#E85C4A"),
      info: hexToRgbTriplet("#29B6F6"),
      text: hexToRgbTriplet("#3E2723"),
      textMuted: hexToRgbTriplet("#5D4037"),
      textSoft: hexToRgbTriplet("#8D6E63"),
      inverse: hexToRgbTriplet("#FFFFFF"),
    },
    ...sharedThemeFoundation,
  },
  antdToken: {
    token: {
      ...sharedAntdStructure.token,
      colorPrimary: "#4CAF50",
      colorSuccess: "#66BB6A",
      colorWarning: "#FFCA28",
      colorError: "#E85C4A",
      colorInfo: "#29B6F6",
      colorText: "#3E2723",
      colorTextSecondary: "#5D4037",
      colorBgBase: "#F1F8E9",
      colorBgContainer: "#FFFFFF",
      colorBorder: "#D7CCC8",
    },
    components: {
      ...sharedAntdStructure.components,
      Input: {
        activeBorderColor: "#4CAF50",
        hoverBorderColor: "#FFCA28",
      },
      Select: {
        activeBorderColor: "#4CAF50",
        hoverBorderColor: "#FFCA28",
      },
      Slider: {
        trackBg: "#4CAF50",
        handleColor: "#FFCA28",
        handleActiveColor: "#388E3C",
        railBg: "#81C784",
      },
      Switch: {
        colorPrimary: "#4CAF50",
      },
    },
  },
  surfaceStyles: {
    pattern:
      "radial-gradient(circle at 20% 18%, rgba(255, 255, 255, 0.72) 0, transparent 24%), radial-gradient(circle at 82% 12%, rgba(255, 112, 67, 0.18) 0, transparent 18%), linear-gradient(135deg, rgba(76, 175, 80, 0.08), rgba(255, 255, 255, 0.35) 55%)",
    spotlight:
      "radial-gradient(circle at top right, rgba(255, 255, 255, 0.55), transparent 46%), linear-gradient(160deg, rgba(255, 202, 40, 0.14), transparent 56%)",
  },
};
