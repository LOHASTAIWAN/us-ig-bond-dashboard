/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans TC"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Inter"', 'monospace'],
      },
      colors: {
        vault: {
          bg: '#0B1120',
          card: '#111827',
          elevated: '#162033',
          border: '#1F2937',
        },
        porcelain: {
          bg: '#F8F7F4',
          card: '#FFFFFF',
          elevated: '#F3F1EC',
          border: '#E5E2D9',
        },
        gold: {
          DEFAULT: '#D4AF37',
          light: '#E6C86E',
          dark: '#A8871F',
          muted: 'rgba(212, 175, 55, 0.14)',
        },
        emeraldBrand: '#10B981',
        amberBrand: '#F59E0B',
        coralBrand: '#EF4444',
      },
      boxShadow: {
        vault: '0 10px 30px -12px rgba(0, 0, 0, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.04)',
        porcelain: '0 8px 24px -10px rgba(15, 23, 42, 0.07), inset 0 1px 0 0 rgba(255, 255, 255, 0.9)',
      },
    },
  },
  plugins: [],
};
