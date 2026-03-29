import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";
import tailwindcssAnimate from "tailwindcss-animate";

const withOpacity = (variableName: string) => `rgb(var(${variableName}) / <alpha-value>)`;

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1440px",
      },
    },
    extend: {
      colors: {
        canvas: withOpacity("--color-canvas"),
        surface: withOpacity("--color-surface"),
        "surface-muted": withOpacity("--color-surface-muted"),
        "surface-strong": withOpacity("--color-surface-strong"),
        line: withOpacity("--color-line"),
        "line-strong": withOpacity("--color-line-strong"),
        primary: withOpacity("--color-primary"),
        "primary-soft": withOpacity("--color-primary-soft"),
        "primary-strong": withOpacity("--color-primary-strong"),
        accent: withOpacity("--color-accent"),
        "accent-soft": withOpacity("--color-accent-soft"),
        success: withOpacity("--color-success"),
        warning: withOpacity("--color-warning"),
        danger: withOpacity("--color-danger"),
        info: withOpacity("--color-info"),
        "primary-text": withOpacity("--color-text"),
        "muted-text": withOpacity("--color-text-muted"),
        "soft-text": withOpacity("--color-text-soft"),
        inverse: withOpacity("--color-inverse"),
      },
      fontFamily: {
        brand: ["var(--font-brand)"],
        body: ["var(--font-body)"],
      },
      boxShadow: {
        surface: "var(--shadow-surface)",
        floating: "var(--shadow-floating)",
        inset: "var(--shadow-inset)",
      },
      borderRadius: {
        panel: "var(--radius-panel)",
        card: "var(--radius-card)",
        pill: "var(--radius-pill)",
      },
      spacing: {
        section: "var(--space-section)",
        block: "var(--space-block)",
        cluster: "var(--space-cluster)",
        panel: "var(--space-panel)",
      },
      maxWidth: {
        layout: "var(--layout-max-width)",
        wide: "var(--layout-wide-width)",
        rail: "var(--layout-rail-width)",
      },
      fontSize: {
        hero: ["var(--font-size-hero)", { lineHeight: "1.05", fontWeight: "800" }],
        title: ["var(--font-size-title)", { lineHeight: "1.12", fontWeight: "700" }],
        section: ["var(--font-size-section)", { lineHeight: "1.2", fontWeight: "700" }],
        body: ["var(--font-size-body)", { lineHeight: "1.7", fontWeight: "400" }],
        caption: ["var(--font-size-caption)", { lineHeight: "1.5", fontWeight: "500" }],
      },
    },
  },
  plugins: [tailwindcssAnimate, typography],
} satisfies Config;
