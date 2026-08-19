/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#4ADE80',
          hover: '#22C55E',
          light: '#86EFAC',
          subtle: 'rgba(74, 222, 128, 0.12)',
        },
        neutral: {
          bg1: 'hsl(110, 35%, 97%)',
          bg2: 'hsl(110, 30%, 99%)',
          bg3: 'hsl(100, 20%, 95%)',
          bg4: 'hsl(100, 18%, 90%)',
          bg5: 'hsl(100, 14%, 82%)',
          bg6: 'hsl(100, 10%, 72%)',
        },
        text: {
          primary: '#1F2937',
          secondary: '#4B5563',
          muted: '#6B7280',
        },
        border: {
          subtle: 'hsla(100, 20%, 30%, 0.08)',
          DEFAULT: 'hsla(100, 20%, 30%, 0.16)',
          strong: 'hsla(100, 20%, 25%, 0.28)',
        },
        status: {
          success: '#4ADE80',
          warning: '#B45309',
          error: '#B91C1C',
          info: '#1D4ED8',
        },
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        glow: '0 0 20px rgba(74, 222, 128, 0.28)',
        'glow-lg': '0 0 40px rgba(74, 222, 128, 0.35)',
        card: '0 8px 28px rgba(16, 24, 40, 0.08)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
