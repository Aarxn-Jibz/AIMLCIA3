/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // <--- This line ensures it reads your App.tsx
  ],
  theme: {
    extend: {
      colors: {
        "primary": "#F5E6CA",       // The cream background
        "primary-dark": "#E8D5B5",
        "primary-light": "#FFF8E7",
        "accent-green": "#042616",  // The dark green text
        "gold": "#D4AF37",
        "gold-deep": "#B4941F",
      },
      fontFamily: {
        "display": ["Spline Sans", "sans-serif"]
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        }
      }
    },
  },
  plugins: [],
}