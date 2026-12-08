import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  // The pre-rebrand homepage (app/page.tsx + components/legacy-home) keeps its
  // original tokens and fonts. Every utility generated here is scoped under
  // .legacy-home, so it outranks the site-wide brand config on the homepage and
  // can never leak onto any other page. Preflight already comes from globals.css.
  important: '.legacy-home',
  corePlugins: { preflight: false },
  content: [
    './app/page.tsx',
    './components/legacy-home/**/*.{ts,tsx}',
    './components/type.ts', // shared heading scale
  ],
  theme: {
    extend: {
      // Desktop-width screens with little height (e.g. 1280x720 laptops):
      // sections that must fit one screen tighten their spacing here.
      screens: {
        short: { raw: '(min-width: 1024px) and (max-height: 820px)' },
      },
      colors: {
        primary: {
          DEFAULT: '#845cf5',
          50:  '#f3efff',
          100: '#e9e1fe',
          200: '#d4c5fd',
          300: '#b89afb',
          400: '#9d75f8',
          500: '#845cf5',
          600: '#7040e8',
          700: '#5e30d0',
          800: '#4e28ab',
          900: '#41238b',
        },
        // Accent — CSS variables from app/globals.css (same as tailwind.config.ts).
        ember: {
          50:  'rgb(var(--ember-50) / <alpha-value>)',
          100: 'rgb(var(--ember-100) / <alpha-value>)',
          200: 'rgb(var(--ember-200) / <alpha-value>)',
          300: 'rgb(var(--ember-300) / <alpha-value>)',
          400: 'rgb(var(--ember-400) / <alpha-value>)',
          500: 'rgb(var(--ember-500) / <alpha-value>)',
          600: 'rgb(var(--ember-600) / <alpha-value>)',
          700: 'rgb(var(--ember-700) / <alpha-value>)',
          800: 'rgb(var(--ember-800) / <alpha-value>)',
          900: 'rgb(var(--ember-900) / <alpha-value>)',
        },
        // Warm neutral used for light-mode page + card surfaces below the hero,
        // in place of pure white. Sits alongside slate rather than replacing it
        // — slate stays the token for text and borders.
        //
        // 100 is the beige from the thyleads-project marketing site (#f7f3eb),
        // carried over verbatim so the two properties match. The rest of the
        // ramp is derived from it: 50 lifts cards off the section, 200/300 sink
        // below it for fills and muted marks.
        sand: {
          50:  '#FDFBF6', // card / raised surfaces (was bg-white)
          100: '#F7F3EB', // section background — thyleads-project beige
          200: '#EEE8DB', // subtle fills
          300: '#E0D7C5', // borders, muted marks on sand
        },
        slate: {
          50:  '#F8F8F7',
          100: '#EFEFED',
          200: '#DDDCD8',
          300: '#C2C0BA',
          400: '#9A978F',
          500: '#6E6B63',
          600: '#4A4842',
          700: '#343330',
          800: '#232220',
          950: '#0D0D0C',
        },
      },
      // Every weight sits 50 below Tailwind's default (Hanken Grotesk is a
      // variable font, so in-between weights render). h2–h4 use fixed
      // font-[N] weights and are not affected.
      fontWeight: {
        thin: '50', extralight: '150', light: '250', normal: '350',
        medium: '450', semibold: '550', bold: '650', extrabold: '750', black: '850',
      },
      fontFamily: {
        sans:      ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono:      ['var(--font-sans)', 'system-ui', 'sans-serif'],
        bricolage: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        // All keys → Hanken Grotesk (loaded once in app/layout.tsx).
        display:   ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        btn:   '8px',
        card:  '12px',
        modal: '16px',
      },
      animation: {
        marquee:  'marquee 45s linear infinite',
        scan:     'scan 6s linear infinite',
        'fade-up': 'fadeUp 0.6s ease-out forwards',
      },
      keyframes: {
        marquee: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        scan: {
          '0%':   { top: '-4px'  },
          '100%': { top: '100%' },
        },
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)'    },
        },
      },
    },
  },
  plugins: [],
};

export default config;
