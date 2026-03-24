import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Geist', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Malayalam', 'sans-serif'],
        mono: ['JetBrains Mono', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Malayalam', 'monospace']
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        border: 'hsl(var(--border))',
        primary: 'hsl(var(--primary))',
        muted: 'hsl(var(--muted))'
      }
    }
  },
  plugins: []
}

export default config
