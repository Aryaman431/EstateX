/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#FAF9F6",
        surface: "#F3F1EC",
        surfaceWhite: "#FFFFFF",
        border: "#E5E2DC",
        textPrimary: "#18181B",
        textSecondary: "#57534E",
        textMuted: "#8C857B",
        accentSlate: "#1E293B",
        accentBronze: "#B45309",
        accentBronzeHover: "#92400E"
      },
      fontFamily: {
        display: ["Playfair Display", "Georgia", "serif"],
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      },
      animation: {
        "float-in": "floatIn 0.8s ease-out forwards",
        "float-out": "floatOut 0.6s ease-in forwards",
        "parallax-slow": "parallaxSlow 20s linear infinite",
        "pulse-subtle": "pulseSubtle 3s ease-in-out infinite"
      },
      keyframes: {
        floatIn: { "0%": { opacity: 0, transform: "translateY(44px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
        floatOut: { "0%": { opacity: 1, transform: "translateY(0) scale(1)" }, "100%": { opacity: 0.5, transform: "translateY(-20px) scale(0.97)" } },
        parallaxSlow: { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-30px)" } },
        pulseSubtle: { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.7 } }
      }
    }
  },
  plugins: []
};
