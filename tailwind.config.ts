import type { Config } from 'tailwindcss';
const c = (n: string) => `rgb(var(--${n}-rgb) / <alpha-value>)`;
const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'), surface: c('surface'), ink: c('ink'), muted: c('muted'), line: c('line'),
        gold: c('gold'), 'gold-ink': c('gold-ink'), 'on-gold': c('on-gold'), danger: c('danger'), ok: c('ok'),
      },
      fontFamily: { display: ['var(--font-display)', 'Georgia', 'serif'], sans: ['var(--font-body)', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
export default config;