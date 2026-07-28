/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        deepBlack: "#111111",
        panelBlack: "#1A1A1A",
        gold: "#FFD700",
        softWhite: "#EEEEEE",
        mutedGray: "#888888",
        danger: "#FF4D4D"
      }
    }
  },
  plugins: []
};
