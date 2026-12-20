/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Near-black surfaces with an ocean-blue tint.
        // Other values are tints and blends of those, for text and surface steps.
        ink: {
          950: '#03090F', // deepest surfaces: inputs, nav, text on light buttons
          900: '#071621', // buttons, menus
          800: '#0B2231', // raised surfaces, chips
          700: '#1A3C51', // hairlines
          600: '#2F566E', // strong borders, inactive bars
        },
        accent: {
          primary: '#6CCBFF', // links, buttons, active states
          secondary: '#B5E3FF', // secondary labels
          tertiary: '#93D8FF', // rare tertiary marks
        },
        slate: {
          100: '#F2F5F7',
          200: '#E6EAEE',
          300: '#E6EAEE',
          400: '#B4BDC6',
          500: '#8C96A0',
        },
      },
      // Labels and icons are silver; blue stays for glows, lines and buttons
      textColor: {
        accent: { primary: '#D5DCE3', secondary: '#D5DCE3', tertiary: '#D5DCE3' },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Poppins', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        'ping-soft': {
          '0%': { transform: 'scale(1)', opacity: '0.7' },
          '80%, 100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        shine: {
          '0%': { transform: 'translateX(-120%) skewX(-20deg)' },
          '100%': { transform: 'translateX(220%) skewX(-20deg)' },
        },
        caret: { '0%, 49%': { opacity: '1' }, '50%, 100%': { opacity: '0' } },
        spin: { to: { transform: 'rotate(360deg)' } },
        'spin-rev': { to: { transform: 'rotate(-360deg)' } },
      },
      animation: {
        'ping-soft': 'ping-soft 1.8s cubic-bezier(0,0,0.2,1) infinite',
        caret: 'caret 1s step-end infinite',
        orbit: 'spin 28s linear infinite',
        'orbit-rev': 'spin-rev 28s linear infinite',
        ring: 'spin 14s linear infinite',
      },
    },
  },
  plugins: [],
};
