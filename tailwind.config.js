/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Black page; navy #11212D and silver #CCD0CF from the palette for everything on it.
        // Every other step is a flat mix of those two (no gradients anywhere).
        white: '#CCD0CF', // silver: headings and strong text
        ink: {
          950: '#000000', // page: pure black
          900: '#0D1117', // every box: dark blue-charcoal, sits cleanly on black
          800: '#0D1117', // every box: same navy, so all boxes match
          700: '#21262D', // hairlines             (navy + 14% silver)
          600: '#30363D', // borders               (navy + 22% silver)
          500: '#484F58', // borders of labels     (navy + 35% silver)
        },
        accent: {
          primary: '#CCD0CF', // silver: links, buttons, active states
          secondary: '#B3B9B9', // silver, a touch softer: secondary labels
          tertiary: '#484F58',
        },
        slate: {
          100: '#CCD0CF',
          200: '#CCD0CF',
          300: '#C1C6C6', // body text
          400: '#A3AAAB', // muted text
          500: '#818A8E',
        },
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'], // titles and subtitles
        sans: ['Manrope', 'system-ui', 'sans-serif'], // all content, menu and logo
        mono: ['Manrope', 'system-ui', 'sans-serif'], // same as content, so every label matches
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
