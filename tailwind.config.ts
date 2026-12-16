import type { Config } from "tailwindcss";
export default {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#0b1020", panel: "#11182b", accent: "#7c6cff" }, boxShadow: { glow: "0 0 45px rgba(124,108,255,.18)" } } },
  plugins: []
} satisfies Config;