/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Instrument Serif"', 'serif'],
        sans: ['Barlow', 'sans-serif']
      },
      colors: {
        ink: '#000000',
        muted: 'rgba(255, 255, 255, 0.6)'
      },
      boxShadow: {
        glass: '0 24px 80px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
      }
    }
  },
  plugins: []
};
