import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          DEFAULT: '#f5efe6',
          dark: '#e8ddd0',
        },
        terracotta: {
          DEFAULT: '#c4714a',
          dark: '#a85a38',
        },
        maquis: {
          DEFAULT: '#3d5a4a',
          light: '#5a7a67',
        },
        sea: '#2a6b8a',
        ink: {
          DEFAULT: '#1a1a18',
          mid: '#3a3a36',
        },
        stone: '#8a857a',
        cream: '#fdfaf7',
        gold: '#d4a97a',
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Cormorant Garamond', 'serif'],
        sans: ['var(--font-jost)', 'Jost', 'sans-serif'],
      },
      borderRadius: {
        ui: '2px',
      },
      letterSpacing: {
        caps: '0.18em',
      },
      maxWidth: {
        container: '1280px',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'sticky-bounce': {
          '0%': { opacity: '0', transform: 'translateY(20px) scale(0.95)' },
          '60%': { opacity: '1', transform: 'translateY(-6px) scale(1.02)' },
          '100%': { transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'sticky-bounce': 'sticky-bounce 0.6s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};

export default config;
