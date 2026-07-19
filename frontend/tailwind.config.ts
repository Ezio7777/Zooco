import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./entities/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}", "./widgets/**/*.{ts,tsx}", "./shared/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      colors: {
        canvas: {
          DEFAULT: "#F5F7F4",
          dark: "#11151A",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          dark: "#1A1F26",
          muted: "#F0F2EE",
          "muted-dark": "#20262F",
        },
        ink: {
          DEFAULT: "#14181C",
          muted: "#6B7280",
          dark: "#F2F4F1",
          "muted-dark": "#9BA3AE",
        },
        brand: {
          50: "#EAF7EE",
          100: "#CBEBD6",
          300: "#7FD19B",
          500: "#22A55D",
          600: "#1C8A4C",
          700: "#166E3D",
          900: "#0E4527",
        },
        category: {
          emerald: "#1F9E6E",
          amber: "#D89A34",
          rose: "#D2596A",
          sky: "#3D8FC4",
          slate: "#6B7280",
        },
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.75rem",
      },
      boxShadow: {
        soft: "0 2px 10px -2px rgba(20, 24, 28, 0.06), 0 8px 24px -8px rgba(20, 24, 28, 0.08)",
        "soft-lg": "0 8px 30px -6px rgba(20, 24, 28, 0.12), 0 20px 48px -12px rgba(20, 24, 28, 0.14)",
        glow: "0 0 0 4px rgba(34, 165, 93, 0.12)",
      },
      keyframes: {
        "pop-in": {
          "0%": { transform: "scale(0.92)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        "pop-in": "pop-in 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
