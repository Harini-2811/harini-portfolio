/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Charcoal and cream theme: near-black page, cream type, condensed display titles.
        white: '#EFE6D6', // headings and strong text: warm cream
        ink: {
          950: '#080706', // page: rich near-pure black
          900: '#1B1A19', // cards, buttons, menus
          800: '#1B1A19', // same as cards, so every box matches
          700: '#252422', // hairlines
          600: '#2F2D2A', // borders
          500: '#403D38', // borders of labels and icon boxes
        },
        accent: {
          primary: '#EADBC3', // cream: main buttons, active states
          secondary: '#A39C90', // warm grey: secondary labels
          tertiary: '#403D38',
          green: '#EADBC3', // the small highlight colour (kept under this name so every use follows the theme)
        },
        slate: {
          100: '#EFE6D6',
          200: '#DDD4C4',
          300: '#C6BEB1', // body text
          400: '#938C81', // muted text
          500: '#6E6961',
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'], // titles: tall, narrow and tight
        sans: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'], // all text, normal width
        mono: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'ping-soft': {
          '0%': { transform: 'scale(1)', opacity: '0.45' },
          '80%, 100%': { transform: 'scale(1.8)', opacity: '0' },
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
        'ping-soft': 'ping-soft 2.8s cubic-bezier(0,0,0.2,1) infinite',
        caret: 'caret 1s step-end infinite',
        orbit: 'spin 50s linear infinite',
        'orbit-rev': 'spin-rev 50s linear infinite',
        ring: 'spin 14s linear infinite',
      },
    },
  },
  plugins: [],
};
