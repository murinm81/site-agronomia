/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        unesp: {
          blue: '#004A8D',
          green: '#008C45',
          red: '#C1272D',
          gold: '#FFD700',
        }
      }
    },
  },
  plugins: [],
}
