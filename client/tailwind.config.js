/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#060709",
        "surface-1": "#0e1015",
        "surface-2": "#161922",
        "surface-3": "#222632",
        hairline: "rgba(255, 255, 255, 0.09)",
        "hairline-soft": "rgba(255, 255, 255, 0.05)",
        ink: "#f8fafc",
        "ink-muted": "#94a3b8",
        "ink-subtle": "#64748b",
        "accent-cyan": "#22d3ee",
        "accent-purple": "#a78bfa",
        "accent-blue": "#3b82f6",
        "accent-yellow": "#fbbf24",
        "accent-red": "#f43f5e",
        "accent-green": "#10b981",
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Helvetica", "Arial", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        md: "10px",
        lg: "14px",
        xl: "18px",
        xxl: "24px",
      },
      lineHeight: {
        tight: "1.15",
        relaxed: "1.65",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "shutter-pop": {
          "0%": { opacity: "0", transform: "scale(0.85)" },
          "30%": { opacity: "1", transform: "scale(1.03)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "shutter-pop": "shutter-pop 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
    },
  },
  plugins: [],
};
