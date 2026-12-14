/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './composables/**/*.js',
    './app.vue',
    './error.vue',
  ],
  theme: {
    extend: {
      colors: {
        paper: '#f6f6f3',
        surface: '#ffffff',
        ink: '#15171c',
        'ink-2': '#3f4450',
        muted: '#5b616d',
        line: '#dcdad2',
        'line-strong': '#bcb9ae',
        link: '#2340b8',
        mark: '#ffe17a',
        good: '#1b6b43',
        'good-bg': '#e6f3ec',
        bad: '#b3261e',
        'bad-bg': '#fbe9e7',
        warn: '#7a4b00',
        'warn-bg': '#fdf0d5',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Newsreader Variable"', 'ui-serif', 'Georgia', 'serif'],
        paper: ['Roboto', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        sheet: '0 1px 2px rgb(21 23 28 / 0.08), 0 12px 32px -12px rgb(21 23 28 / 0.28)',
        pop: '0 12px 32px -8px rgb(21 23 28 / 0.28), 0 0 0 1px rgb(21 23 28 / 0.06)',
      },
    },
  },
  plugins: [],
};
