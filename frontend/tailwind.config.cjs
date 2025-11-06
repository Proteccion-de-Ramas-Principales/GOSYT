// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brandBlue: '#2F80ED',
        brandBlueDark: '#1A73E8',
        statusPending: '#FDE047',
        statusInProgress: '#4D8AFD',
        statusDone: '#34D399',
        statusOverdue: '#F87171',
      },
    },
  },
  plugins: [],
}