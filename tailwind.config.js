/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0052cc',
          50: '#eef6ff',
          100: '#d9ebff',
          200: '#bfdbfe',
          500: '#1b6bf2',
          600: '#0052cc',
          700: '#0747a6',
          800: '#0b3d91',
          900: '#0b1d3a',
        },
        surface: '#f8fafc',
      },
    },
  },
  plugins: [],
};