/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bungee"', '"Black Ops One"', 'system-ui', 'sans-serif'],
        arcade: ['"Chakra Petch"', '"Noto Sans Telugu"', 'system-ui', 'sans-serif'],
        telugu: ['"Noto Sans Telugu"', '"Chakra Petch"', 'sans-serif'],
      },
      colors: {
        sku: {
          ink: '#0d0b14',
          panel: '#181426',
          card: '#221c35',
          oxide: '#b9312a',
          terracotta: '#d9532f',
          gold: '#ffb703',
          cyan: '#00f5d4',
          lime: '#80ed99',
          cream: '#f8f0dc',
        },
      },
      boxShadow: {
        arcade: '0 6px 0 rgba(0, 0, 0, 0.75)',
        'arcade-sm': '0 3px 0 rgba(0, 0, 0, 0.75)',
        glowGold: '0 0 24px rgba(255, 183, 3, 0.5)',
        glowCyan: '0 0 24px rgba(0, 245, 212, 0.45)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        slamIn: {
          '0%': { transform: 'scale(1.6) rotate(-4deg)', opacity: '0' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 3.5s ease-in-out infinite',
        'slam-in': 'slamIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        marquee: 'marquee 24s linear infinite',
      },
    },
  },
  plugins: [],
};
