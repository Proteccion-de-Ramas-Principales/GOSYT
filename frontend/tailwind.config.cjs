// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      width: {
        '75': '18.75rem',
      },
      colors: {
        brand: 'var(--brand)',
        'brand-2': 'var(--brand-2)',
        'brand-dark': '#0A192F',
        'brand-bg': '#F8FAFC',
        'brand-card': '#FFFFFF',
        'brand-accent': '#00C8C8',
        'brand-text': '#1E293B',
        'brand-text-muted': '#64748B',
        dark: 'var(--dark)',
        success: 'var(--success)',
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        muted: 'var(--muted)',
        'muted-foreground': 'var(--muted-foreground)',
        card: 'var(--card)',
        'card-foreground': 'var(--card-foreground)',
        primary: 'var(--primary)',
        'primary-foreground': 'var(--primary-foreground)',
        secondary: 'var(--secondary)',
        'secondary-foreground': 'var(--secondary-foreground)',
        accent: 'var(--accent)',
        'accent-foreground': 'var(--accent-foreground)',
        border: 'var(--border)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'sans-serif'],
        display: ['var(--font-display)', 'sans-serif'],
      },
      boxShadow: {
        elegant: 'var(--shadow-elegant)',
        soft: 'var(--shadow-soft)',
      },
      animation: {
        float: 'var(--animate-float)',
        'pulse-ring': 'var(--animate-pulse-ring)',
      },
    },
  },
  plugins: [require('daisyui')],
}