/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#e6fbff",
          100: "#cff6ff",
          200: "#9deeff",
          300: "#67e1fb",
          400: "#34cbe8",
          500: "#14b8d4",
          600: "#0891b2",
          700: "#0e7490",
          800: "#155e75",
          900: "#0b2a3a"
        },
        sand: {
          50:  "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12"
        }
      }
    }
  },
  plugins: []
};
