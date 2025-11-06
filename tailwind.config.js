/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563eb',
          dark: '#60a5fa',
        },
        success: {
          DEFAULT: '#16a34a',
          dark: '#22c55e',
        },
        danger: {
          DEFAULT: '#dc2626',
          dark: '#f87171',
        },
        warning: {
          DEFAULT: '#ca8a04',
          dark: '#f59e0b',
        }
      }
    },
  },
  plugins: [],
}
