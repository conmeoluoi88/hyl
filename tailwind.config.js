/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: {
          bg: '#0B1120',
          card: '#111827',
          border: '#1F2937',
        }
      }
    },
  },
  plugins: [],
}
