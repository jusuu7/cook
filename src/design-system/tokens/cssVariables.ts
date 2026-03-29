import type { CSSProperties } from "react";

import type { ThemePreset } from "./types";

type CSSVariableStyle = CSSProperties & Record<`--${string}`, string>;

const joinFontStack = (stack: string[]) =>
  stack
    .map((fontName) => {
      if (fontName.includes('"')) {
        return fontName;
      }

      return fontName.includes(" ") ? `"${fontName}"` : fontName;
    })
    .join(", ");

export function createThemeStyle(preset: ThemePreset): CSSVariableStyle {
  const { tokens, surfaceStyles } = preset;

  return {
    "--color-canvas": tokens.colors.canvas,
    "--color-surface": tokens.colors.surface,
    "--color-surface-muted": tokens.colors.surfaceMuted,
    "--color-surface-strong": tokens.colors.surfaceStrong,
    "--color-line": tokens.colors.line,
    "--color-line-strong": tokens.colors.lineStrong,
    "--color-primary": tokens.colors.primary,
    "--color-primary-soft": tokens.colors.primarySoft,
    "--color-primary-strong": tokens.colors.primaryStrong,
    "--color-accent": tokens.colors.accent,
    "--color-accent-soft": tokens.colors.accentSoft,
    "--color-success": tokens.colors.success,
    "--color-warning": tokens.colors.warning,
    "--color-danger": tokens.colors.danger,
    "--color-info": tokens.colors.info,
    "--color-text": tokens.colors.text,
    "--color-text-muted": tokens.colors.textMuted,
    "--color-text-soft": tokens.colors.textSoft,
    "--color-inverse": tokens.colors.inverse,
    "--font-brand": joinFontStack(tokens.typography.brandStack),
    "--font-body": joinFontStack(tokens.typography.bodyStack),
    "--radius-panel": tokens.radius.panel,
    "--radius-card": tokens.radius.card,
    "--radius-pill": tokens.radius.pill,
    "--shadow-surface": tokens.shadow.surface,
    "--shadow-floating": tokens.shadow.floating,
    "--shadow-inset": tokens.shadow.inset,
    "--space-section": tokens.spacing.section,
    "--space-block": tokens.spacing.block,
    "--space-cluster": tokens.spacing.cluster,
    "--space-panel": tokens.spacing.panel,
    "--layout-max-width": tokens.layout.maxWidth,
    "--layout-wide-width": tokens.layout.wideWidth,
    "--layout-rail-width": tokens.layout.railWidth,
    "--font-size-hero": tokens.typography.heroSize,
    "--font-size-title": tokens.typography.titleSize,
    "--font-size-section": tokens.typography.sectionSize,
    "--font-size-body": tokens.typography.bodySize,
    "--font-size-caption": tokens.typography.captionSize,
    "--surface-pattern": surfaceStyles.pattern,
    "--surface-spotlight": surfaceStyles.spotlight,
  };
}
