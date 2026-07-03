/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#000000",
        "surface-1": "#15181e",
        "surface-2": "#1f232b",
        "surface-3": "#3b3d45",
        hairline: "#3b3d45",
        "hairline-soft": "#252830",
        ink: "#ffffff",
        "ink-muted": "#b2b6bd",
        "ink-subtle": "#656a76",
        "accent-cyan": "#14c6cb",
        "accent-purple": "#7b42bc",
        "accent-blue": "#1868f2",
        "accent-yellow": "#ffcf25",
        "accent-red": "#e62b1e",
        "accent-green": "#00ca8e",
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Helvetica", "Arial", "sans-serif"],
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        xxl: "24px",
      },
      lineHeight: {
        tight: "1.18",
        relaxed: "1.69",
      }
    },
  },
  plugins: [],
}
