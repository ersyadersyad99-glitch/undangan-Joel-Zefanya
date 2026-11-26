/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#040B16',
          900: '#0A192F',
          800: '#112240',
          700: '#1D3557',
          600: '#26456F',
        },
        ivory: {
          50: '#FDFBF8',
          100: '#FAF7F2',
          200: '#F2ECE1',
          300: '#E5DAC8',
        },
        gold: {
          200: '#F3E3BD',
          300: '#E4C888',
          400: '#D4B46E',
          500: '#C5A059',
          600: '#A6833E',
          700: '#826329',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Cinzel"', '"Cormorant Garamond"', 'serif'],
      },
      boxShadow: {
        luxury: '0 24px 60px -18px rgba(4, 11, 22, 0.45)',
        goldGlow: '0 0 35px rgba(197, 160, 89, 0.25)',
        cardIvory: '0 20px 50px -20px rgba(10, 25, 47, 0.14)',
      },
    },
  },
  plugins: [],
};
