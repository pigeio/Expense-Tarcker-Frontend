/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#181824',       // Deep Navy Background
          card: '#222232',     // Lighter Card Background
          accent: '#2d2d44',
        },
        brand: {
          blue: '#2facfc',     // Neon Blue
          purple: '#b936ee',   // Neon Purple
          pink: '#ff5b79',     // Pink
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'slide-up': 'slideUp 0.3s ease-out forwards',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}