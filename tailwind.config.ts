import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx,jsx,js}",
    "./src/components/**/*.{ts,tsx,jsx,js}"
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "#6366f1",
          foreground: "#ffffff"
        },
        secondary: {
          DEFAULT: "#f3f4f6",
          foreground: "#111827"
        },
        muted: {
          DEFAULT: "#6b7280",
          foreground: "#9ca3af"
        },
        accent: {
          DEFAULT: "#e0e7ff",
          foreground: "#3730a3"
        },
        input: "#d1d5db",
        ring: "#6366f1"
      }
    }
  },
  plugins: [require("tailwindcss-animate")]
} satisfies Config;