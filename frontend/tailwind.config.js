/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        accent: { DEFAULT: "#12726A", dark: "#3FD9C4" },
      },
    },
  },
  plugins: [],
};
