/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        display: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: { 50:'#f7f9fc',100:'#eef2f7',200:'#dde5ef',300:'#b9c6d8',400:'#8fa3bd',500:'#647c9c',600:'#4c6282',700:'#3b4e69',800:'#2a3a52',900:'#1c2b42',950:'#101b2e' },
        leaf: { 50:'#effdf3',100:'#d9f9e2',200:'#b3f2c6',300:'#7ee6a3',400:'#3ed67c',500:'#1fc45c',600:'#14a34a',700:'#0f803c',800:'#0d6531' },
        sky2: { 100:'#ddf3ff',300:'#7fd1f7',400:'#38bdf8',500:'#0ea5e9',600:'#0284c7',700:'#0369a1' },
        grape: { 100:'#f0e4ff',300:'#cda8ff',400:'#b07dff',500:'#9b5cf5',600:'#7c3aed',700:'#6425c9' },
        tang: { 100:'#ffe8d6',300:'#ffb27d',400:'#ff8f3d',500:'#f97316',600:'#ea580c',700:'#c2410c' },
        coral: { 50:'#fff1f2',100:'#ffe0e3',200:'#ffb3bc',300:'#ff8a97',400:'#fb5e73',500:'#f43f57',600:'#d92c45',700:'#b21e36' },
        honey: { 100:'#fff3d6',200:'#ffe3a3',300:'#ffd166',400:'#ffc93d',500:'#f5b301' },
        mint: { 100:'#d9f9e2',300:'#7ee6a3',500:'#1fc45c',700:'#0f803c' },
      },
      boxShadow: {
        card: '0 2px 0 0 rgb(28 43 66 / 0.08)',
        chunky: '0 4px 0 0 rgb(0 0 0 / 0.18)',
      },
    },
  },
  plugins: [],
};
