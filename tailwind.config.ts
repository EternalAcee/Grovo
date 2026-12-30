import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#278c89',
        accent: '#F4A261',
        canvas: '#F8F6F2',
        success: '#2A9D8F',
        refuse: '#E76F51',
        ink: '#1A1A1A',
      },
      fontFamily: {
        sans: ['Manrope Variable', 'system-ui', 'sans-serif'],
        display: ['Bricolage Grotesque Variable', 'Manrope Variable', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
