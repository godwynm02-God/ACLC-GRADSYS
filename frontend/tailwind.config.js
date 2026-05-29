/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#b9dffc',
          300: '#7cc5fa',
          400: '#36a6f4',
          500: '#0c8ce7',
          600: '#006fc7',
          700: '#0159a1',
          800: '#064b85',
          900: '#0b406e',
          950: '#072849',
        },
        secondary: {
          50: '#f5f7fa',
          100: '#ebeef3',
          200: '#d3dbe5',
          300: '#aebdcf',
          400: '#8399b3',
          500: '#647b96',
          600: '#4f6279',
          700: '#414f63',
          800: '#374352',
          900: '#303a46',
          950: '#202630',
        },
        success: {
          500: '#22c55e',
          600: '#16a34a',
        },
        warning: {
          500: '#f59e0b',
          600: '#d97706',
        },
        danger: {
          500: '#ef4444',
          600: '#dc2626',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
