/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1e3a5f',
        secondary: '#2dd4bf',
        success: '#22c55e',
        danger: '#ef4444',
      }
    },
  },
  plugins: [],
}