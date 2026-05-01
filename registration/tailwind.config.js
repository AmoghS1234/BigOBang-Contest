/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        space: {
          dark: '#0B0D17',
          panel: '#1A1D2D',
          neon: '#00F0FF',
          alert: '#FF2A2A',
          success: '#39FF14'
        }
      },
      fontFamily: {
        mono: ['"Fira Code"', 'monospace'], // Great for coding interfaces
        sans: ['"Inter"', 'sans-serif']
      }
    },
  },
  plugins: [],
}