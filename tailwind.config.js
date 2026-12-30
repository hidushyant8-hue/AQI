/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#07090C',
          900: '#0C0F14',
          850: '#11151C',
          800: '#171C26',
          700: '#222937',
        },
      },
      boxShadow: {
        glow: '0 0 60px -15px var(--aqi-glow, rgba(16, 185, 129, 0.25))',
        panel: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 12px 32px -12px rgba(0,0,0,0.45)',
      },
    },
  },
  plugins: [],
};
