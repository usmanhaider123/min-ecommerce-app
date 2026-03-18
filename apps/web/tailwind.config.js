/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#f0f7ff",
          100: "#dfeeff",
          200: "#b8dcff",
          300: "#78c0ff",
          400: "#3aa0ff",
          500: "#0a7cff",
          600: "#005cd4",
          700: "#0049ab",
          800: "#003f8d",
          900: "#003574",
          950: "#00214d",
        },
        surface: {
          0:   "#ffffff",
          50:  "#f8f9fb",
          100: "#f1f3f6",
          200: "#e3e7ed",
          300: "#cdd3dc",
          400: "#9ba5b4",
          500: "#6b7685",
          600: "#4a5568",
          700: "#374151",
          800: "#1f2937",
          900: "#111827",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
        display: ['"Outfit"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(12px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        pulseSoft: { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0.6" } },
      },
    },
  },
  plugins: [],
};
