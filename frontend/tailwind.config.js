/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f0f9ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9", // Sky Blue
          600: "#0284c7",
          700: "#0369a1",
          800: "#075985",
          900: "#0c4a6e",
        },
        secondary: {
          50: "#fff1f2",
          500: "#f43f5e", // Rose
          600: "#e11d48",
        },
        "dark-bg": "#0f172a", // Slate 900
        "light-bg": "#f8fafc", // Slate 50
        "dark-text": "#f1f5f9", // Slate 100
        "light-text": "#1e293b", // Slate 800
        "border-light": "#e2e8f0", // Slate 200
        "border-dark": "#334155", // Slate 700
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Outfit", "sans-serif"],
      },
    },
  },
  plugins: [],
};
