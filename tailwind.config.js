/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--primary-rgb) / <alpha-value>)',
          strong: 'rgb(var(--primary-strong-rgb) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
};
