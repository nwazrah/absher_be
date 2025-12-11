/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0f9d58', // Absher-like green
        muted: '#f5f7f5',
      },
      fontFamily: {
        sans: ['"Tajawal"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

