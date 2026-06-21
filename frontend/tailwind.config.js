/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        mist: "#f4efe7",
        ember: "#f97316",
        lagoon: "#0f766e",
        sand: "#fff8ee",
      },
      boxShadow: {
        glow: "0 24px 60px rgba(15, 23, 42, 0.16)",
      },
      keyframes: {
        floatIn: {
          "0%": { opacity: 0, transform: "translateY(18px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        floatIn: "floatIn 0.5s ease-out forwards",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Instrument Sans'", "sans-serif"],
      },
    },
  },
  plugins: [],
};

