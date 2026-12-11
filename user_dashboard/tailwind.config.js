/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        saffron: {
          50: '#fff8ed',
          100: '#ffefd4',
          200: '#ffdca8',
          300: '#ffc270',
          400: '#fe9c37',
          500: '#f97316',
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        marigold: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
        },
        sandstone: {
          50: '#fffdf9',
          100: '#fcf7ec',
          200: '#f5ebd6',
          300: '#ead8b8',
          400: '#d8bc8e',
        },
        godavari: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        espresso: {
          700: '#44382f',
          800: '#2d231c',
          900: '#1c140e',
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Noto Sans Telugu"',
          '"Noto Sans Devanagari"',
          'system-ui',
          'sans-serif',
        ],
        serif: ['"Cormorant Garamond"', '"Noto Serif"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 10px 35px -10px rgba(124, 45, 18, 0.10)',
        card: '0 4px 20px -2px rgba(28, 20, 14, 0.06), 0 2px 8px -2px rgba(28, 20, 14, 0.04)',
        glow: '0 0 36px rgba(249, 115, 22, 0.35)',
      },
      animation: {
        'pulse-ring': 'pulseRing 1.8s cubic-bezier(0.24, 0, 0.38, 1) infinite',
        float: 'floatSlow 5s ease-in-out infinite',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.8' },
          '70%': { transform: 'scale(1.45)', opacity: '0' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
};
