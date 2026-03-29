import type { ThemePreset } from "../tokens/types";
import { hexToRgbTriplet } from "../tokens/color";
import { sharedAntdStructure, sharedThemeFoundation } from "./shared";

export const neutralTheme: ThemePreset = {
  name: "neutral",
  label: "中性工坊",
  description: "更克制的明亮主题，适合网页工具、后台工作台和博客内容页。",
  tokens: {
    colors: {
      canvas: hexToRgbTriplet("#F5F3F0"),
      surface: hexToRgbTriplet("#FFFFFF"),
      surfaceMuted: hexToRgbTriplet("#F1ECE5"),
      surfaceStrong: hexToRgbTriplet("#E0D7CA"),
      line: hexToRgbTriplet("#CEC4B7"),
      lineStrong: hexToRgbTriplet("#8E8274"),
      primary: hexToRgbTriplet("#3F5C78"),
      primarySoft: hexToRgbTriplet("#DFEAF4"),
      primaryStrong: hexToRgbTriplet("#2A4157"),
      accent: hexToRgbTriplet("#B56D49"),
      accentSoft: hexToRgbTriplet("#F7E5DB"),
      success: hexToRgbTriplet("#4A8B67"),
      warning: hexToRgbTriplet("#C89037"),
      danger: hexToRgbTriplet("#B85C55"),
      info: hexToRgbTriplet("#557EAE"),
      text: hexToRgbTriplet("#222525"),
      textMuted: hexToRgbTriplet("#5D615C"),
      textSoft: hexToRgbTriplet("#7C7F79"),
      inverse: hexToRgbTriplet("#FFFFFF"),
    },
    ...sharedThemeFoundation,
  },
  antdToken: {
    token: {
      ...sharedAntdStructure.token,
      colorPrimary: "#3F5C78",
      colorSuccess: "#4A8B67",
      colorWarning: "#C89037",
      colorError: "#B85C55",
      colorInfo: "#557EAE",
      colorText: "#222525",
      colorTextSecondary: "#5D615C",
      colorBgBase: "#F5F3F0",
      colorBgContainer: "#FFFFFF",
      colorBorder: "#CEC4B7",
    },
    components: {
      ...sharedAntdStructure.components,
      Input: {
        activeBorderColor: "#3F5C78",
        hoverBorderColor: "#557EAE",
      },
      Select: {
        activeBorderColor: "#3F5C78",
        hoverBorderColor: "#557EAE",
      },
      Slider: {
        trackBg: "#3F5C78",
        handleColor: "#3F5C78",
        handleActiveColor: "#2A4157",
        railBg: "#DFEAF4",
      },
      Switch: {
        colorPrimary: "#3F5C78",
      },
    },
  },
  surfaceStyles: {
    pattern:
      "radial-gradient(circle at 12% 14%, rgba(255, 255, 255, 0.72) 0, transparent 20%), linear-gradient(145deg, rgba(63, 92, 120, 0.04), rgba(255, 255, 255, 0.45) 58%), radial-gradient(circle at 88% 10%, rgba(181, 109, 73, 0.11) 0, transparent 18%)",
    spotlight:
      "radial-gradient(circle at top right, rgba(255, 255, 255, 0.6), transparent 48%), linear-gradient(160deg, rgba(63, 92, 120, 0.06), transparent 55%)",
  },
};
