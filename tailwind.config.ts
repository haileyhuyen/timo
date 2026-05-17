import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#00B14F",
          dark: "#008C3E",
          light: "#00D964",
        },
        surface: "#FFFFFF",
        background: "#F5F7FA",
        ink: {
          primary: "#0F1419",
          secondary: "#5A6472",
        },
        border: "#E5E8EC",
        success: "#16A34A",
        warning: "#F59E0B",
        danger: "#DC2626",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        "hero-xl": ["28px", { lineHeight: "34px", fontWeight: "700" }],
        "heading-l": ["22px", { lineHeight: "28px", fontWeight: "600" }],
        "heading-m": ["18px", { lineHeight: "24px", fontWeight: "600" }],
        body: ["15px", { lineHeight: "22px", fontWeight: "400" }],
        caption: ["13px", { lineHeight: "18px", fontWeight: "400" }],
      },
      borderRadius: {
        card: "16px",
        hero: "20px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.06)",
        hero: "0 6px 24px rgba(0,177,79,0.12), 0 2px 6px rgba(15,20,25,0.04)",
        sheet: "0 -8px 32px rgba(0,0,0,0.12)",
      },
      keyframes: {
        "slide-up": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "slide-up": "slide-up 250ms cubic-bezier(0.16, 1, 0.3, 1)",
        "fade-in": "fade-in 200ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
