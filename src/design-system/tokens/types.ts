import type { ThemeConfig } from "antd";

export type ThemeName = "rainforest" | "neutral";

export type RgbTriplet = `${number} ${number} ${number}`;

export interface DesignTokens {
  colors: {
    canvas: RgbTriplet;
    surface: RgbTriplet;
    surfaceMuted: RgbTriplet;
    surfaceStrong: RgbTriplet;
    line: RgbTriplet;
    lineStrong: RgbTriplet;
    primary: RgbTriplet;
    primarySoft: RgbTriplet;
    primaryStrong: RgbTriplet;
    accent: RgbTriplet;
    accentSoft: RgbTriplet;
    success: RgbTriplet;
    warning: RgbTriplet;
    danger: RgbTriplet;
    info: RgbTriplet;
    text: RgbTriplet;
    textMuted: RgbTriplet;
    textSoft: RgbTriplet;
    inverse: RgbTriplet;
  };
  typography: {
    brandStack: string[];
    bodyStack: string[];
    heroSize: string;
    titleSize: string;
    sectionSize: string;
    bodySize: string;
    captionSize: string;
  };
  spacing: {
    section: string;
    block: string;
    cluster: string;
    panel: string;
  };
  radius: {
    panel: string;
    card: string;
    pill: string;
  };
  shadow: {
    surface: string;
    floating: string;
    inset: string;
  };
  border: {
    defaultWidth: string;
    strongWidth: string;
  };
  icon: {
    hero: string;
    section: string;
    badge: string;
    chip: string;
  };
  layout: {
    maxWidth: string;
    wideWidth: string;
    railWidth: string;
  };
}

export interface ThemePreset {
  name: ThemeName;
  label: string;
  description: string;
  tokens: DesignTokens;
  antdToken: ThemeConfig;
  surfaceStyles: {
    pattern: string;
    spotlight: string;
  };
}
