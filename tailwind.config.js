/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand palette — each pastel has a "deep" sibling for borders, icons & motifs
        ivory: { DEFAULT: '#FAF8F2', deep: '#F2EEE2' },
        paper: '#FFFDF9',
        blush: { DEFAULT: '#F2DCE1', deep: '#E6BFC9' },
        lavender: { DEFAULT: '#E9E3F4', deep: '#CFC5E8' },
        sage: { DEFAULT: '#DDE8D9', deep: '#BBD0B4' },
        peach: { DEFAULT: '#F6E0D0', deep: '#EBC3A6' },
        butter: { DEFAULT: '#F7EDC9', deep: '#EBD895' },
        // Dark warm brown for text — never pure black
        cocoa: {
          DEFAULT: '#51463F',
          soft: '#7B6D64',
          muted: '#A19489',
          line: '#E9E1D5',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 14px -4px rgba(81, 70, 63, 0.10)',
        lift: '0 14px 34px -14px rgba(81, 70, 63, 0.28)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'slide-in': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'fade-in': { from: { opacity: 0 }, to: { opacity: 1 } },
      },
      animation: {
        'slide-in': 'slide-in 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        'fade-in': 'fade-in 0.2s ease-out',
      },
    },
  },
  plugins: [],
}
