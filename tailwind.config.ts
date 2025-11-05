import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f3ff",
          100: "#ebe9ff",
          200: "#c9c3ff",
          300: "#a49cff",
          400: "#8174ff",
          500: "#6c5ce7",
          600: "#5a4bd6",
          700: "#4b3cc7",
          800: "#3a2faf",
          900: "#2e258d"
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"]
      },
      boxShadow: {
        focus: "0 0 0 3px rgba(108, 92, 231, 0.35)"
      }
    }
  },
  plugins: []
};

export default config;
