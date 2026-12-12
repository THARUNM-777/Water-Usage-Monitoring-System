/**
 * @fileoverview Tailwind CSS theme palette (Modern blue, white, and dark navy).
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          800: '#162442',
          900: '#0f1b33',
          950: '#091224',
        },
        aqua: {
          50: '#eff8ff',
          100: '#dbeefe',
          200: '#bfe2fe',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        wave: 'waveSlide 4s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        waveSlide: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
