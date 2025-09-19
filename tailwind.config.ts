import type { Config } from 'tailwindcss'

export default {
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/app/globals.css'
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0B1220',
        card: '#0f172a',
        edge: '#1e293b'
      }
    }
  },
  darkMode: 'media',
  plugins: []
} satisfies Config
