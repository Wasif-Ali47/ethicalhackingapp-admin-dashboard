import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      borderColor: {
        border: "rgb(var(--border))",
      },
      colors: {
        primary: {
          DEFAULT: "#1A736E",
          foreground: "#ffffff",
          hover: "#155a56",
          light: "#2C8C85",
          muted: "#A8DADC",
        },
        sidebar: {
          DEFAULT: "#1A736E",
          active: "#155a56",
          foreground: "rgba(255,255,255,0.9)",
          muted: "rgba(255,255,255,0.7)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)",
        "card-hover": "0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
