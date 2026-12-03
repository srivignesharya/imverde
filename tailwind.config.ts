import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#EAF4EE",
          100: "#D3E9DB",
          200: "#A7D3B8",
          300: "#72B592",
          400: "#3F9270",
          500: "#248F68",
          600: "#1C7458",
          700: "#155746",
          800: "#0F3D31",
          900: "#0A2E25",
          950: "#06211A",
        },
        sprout: "#b6ff6e",
        gold: "#ffb84d",
        clay: "#ff6b4a",
        paper: "#eafff2",
        sand: "#0a1d16",
        ink: "#05130c",
        // theme-aware tokens (driven by CSS variables in globals.css)
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        "surface-2": "rgb(var(--surface-2) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        content: "rgb(var(--content) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--f-barlow)", "Arial Narrow", "sans-serif"],
        sans: [
          "var(--f-plex)",
          "Plus Jakarta Sans",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
        mono: ["var(--f-plex)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      boxShadow: {
        lift: "0 1px 2px rgb(6 33 26 / 0.04), 0 12px 32px -12px rgb(6 33 26 / 0.18)",
        "lift-lg": "0 2px 4px rgb(6 33 26 / 0.05), 0 32px 64px -24px rgb(6 33 26 / 0.28)",
        inset: "inset 0 1px 0 rgb(255 255 255 / 0.06)",
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "pulse-ring": {
          "0%": { opacity: "0.55", transform: "scale(0.9)" },
          "70%, 100%": { opacity: "0", transform: "scale(1.35)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.8s infinite",
        float: "float 6s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;
