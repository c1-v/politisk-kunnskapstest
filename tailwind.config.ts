import type { Config } from "tailwindcss";

// Design tokens live as CSS custom properties in src/styles/index.css.
// Tailwind colors reference those variables so the palette is tuned in one place.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        "paper-2": "var(--paper-2)",
        "paper-edge": "var(--paper-edge)",
        ink: "var(--ink)",
        "ink-soft": "var(--ink-soft)",
        muted: "var(--muted)",
        vermilion: "var(--vermilion)",
        "vermilion-soft": "var(--vermilion-soft)",
        blue: "var(--blue)",
        correct: "var(--correct)",
        incorrect: "var(--incorrect)",
        rule: "var(--rule)",
        // Aliases kept so any stray references resolve sensibly.
        bg: "var(--paper)",
        fg: "var(--ink)",
        accent: "var(--vermilion)",
        border: "var(--rule)",
        surface: "var(--paper-2)",
      },
      fontFamily: {
        display: ['"Fraunces"', "Georgia", "serif"],
        body: ['"Newsreader"', "Georgia", "serif"],
        hand: ['"Caveat"', "cursive"],
      },
      fontSize: {
        xs: ["13px", { lineHeight: "1.45" }],
        sm: ["15px", { lineHeight: "1.5" }],
        base: ["19px", { lineHeight: "1.6" }],
        lg: ["22px", { lineHeight: "1.4" }],
        xl: ["28px", { lineHeight: "1.18", letterSpacing: "-0.01em" }],
        "2xl": ["38px", { lineHeight: "1.05", letterSpacing: "-0.018em" }],
        hero: ["clamp(44px, 8vw, 80px)", { lineHeight: "0.96", letterSpacing: "-0.022em" }],
        figure: ["clamp(72px, 16vw, 148px)", { lineHeight: "0.84", letterSpacing: "-0.03em" }],
      },
      borderRadius: {
        DEFAULT: "3px",
        lg: "4px",
        sm: "2px",
      },
      maxWidth: {
        page: "840px",
      },
    },
  },
  plugins: [],
} satisfies Config;
