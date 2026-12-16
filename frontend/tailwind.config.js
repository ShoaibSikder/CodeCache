const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: { bg: v('bg'), surface: v('surface'), ink: v('ink'), muted: v('muted'), line: v('line'),
        brand: v('brand'), 'on-brand': v('on-brand'), xp: v('xp'), ok: v('ok'), danger: v('danger'), code: v('code'), logo: v('logo') },
      fontFamily: {
        display: ['"DM Sans Variable"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans Variable"', 'system-ui', 'sans-serif'],
        mono: ['"Consolas"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { card: '14px' },
    },
  },
  plugins: [],
};
