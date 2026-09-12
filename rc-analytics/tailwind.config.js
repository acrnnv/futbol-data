/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vino: { DEFAULT: '#6B1028', dark: '#4A0B1C', light: '#8E2440' },
        dorado: { DEFAULT: '#C9A227', light: '#E3C566' },
        tinta: '#14110F',
        humo: '#F5F3F0',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Montserrat', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
