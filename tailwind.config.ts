import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-fredoka)", "Nunito", "sans-serif"],
        sans: ["var(--font-nunito)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      colors: {
        vale: {
          sky: "#E0F4FF",
          meadow: "#D9F5C4",
          leaf: "#2E9E5B",
          forest: "#1B5E3A",
          earth: "#8B5A2B",
          clay: "#B87A44",
          sand: "#FDF6E4",
          amber: "#F59E0B",
          lava: "#EA580C",
        },
        scratch: {
          header: "#2B6B46",
          events: "#FFBF00",
          select: "#4C97FF",
          dinos: "#38B000",
          join: "#FF8C1A",
          where: "#CF63CF",
          canvas: "#F9F7F1",
        },
      },
      boxShadow: {
        chunky: "0 4px 0 0 rgba(0,0,0,0.18)",
        "chunky-lg": "0 6px 0 0 rgba(0,0,0,0.22)",
        block: "0 3px 0 0 rgba(0,0,0,0.20)",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(245, 158, 11, 0.45)" },
          "50%": { boxShadow: "0 0 24px 6px rgba(245, 158, 11, 0.65)" },
        },
      },
      animation: {
        "float-slow": "floatSlow 4s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
