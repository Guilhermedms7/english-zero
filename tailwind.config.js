/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        ink: { 50:'#f4f6fb',100:'#e6ebf5',200:'#c9d4ea',300:'#a3b4d6',400:'#7a90bd',500:'#5a72a3',600:'#465a86',700:'#39496c',800:'#2c3a57',900:'#1d2740',950:'#121a2e' },
        coral: { 50:'#fff4f1',100:'#ffe6de',200:'#ffc9b8',300:'#ffa488',400:'#fb7a52',500:'#f2542d',600:'#d63f1c',700:'#b23216' },
        honey: { 100:'#fdf0d5',200:'#fbe0a6',300:'#f8cb72',400:'#f4b63f',500:'#eda51c' },
        mint: { 100:'#dcf5e9',300:'#8fe0bb',500:'#22b573',700:'#147a4c' },
      },
      boxShadow: { card: '0 10px 30px -12px rgb(18 26 46 / 0.25)' },
    },
  },
  plugins: [],
};
