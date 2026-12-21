/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Black and white: graphite surfaces, white accents.
        // Other values are tints and blends of those, for text and surface steps.
        ink: {
          950: '#0C0D0F', // deepest surfaces: inputs, nav, text on light buttons
          900: '#17191C', // buttons, menus
          800: '#202226', // raised surfaces, chips
          700: '#32363B', // hairlines
          600: '#484D54', // strong borders, inactive bars
          500: '#5A6068', // borders of labels and icon boxes
        },
        accent: {
          primary: '#FFFFFF', // white: links, buttons, active states
          secondary: '#FFFFFF', // white: secondary labels
          tertiary: '#F1F3F5', // soft white: rare tertiary marks
        },
        slate: {
          100: '#FFFFFF',
          200: '#F7F8F9',
          300: '#F1F3F5',
          400: '#D6DBE0',
          500: '#8C96A0',
        },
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
