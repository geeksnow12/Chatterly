/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand
        primary: {
          DEFAULT: '#6c63ff',
          hover: '#5a52e0',
          light: '#ede9ff',
        },
        // Dark mode surfaces
        dark: {
          bg: '#0f1117',
          surface: '#1a1d27',
          elevated: '#22263a',
          border: '#2e3352',
          muted: '#4a5175',
        },
        // Status
        online: '#22c55e',
        offline: '#6b7280',
        typing: '#a78bfa',
        unread: '#ef4444',
        delivered: '#60a5fa',
        seen: '#6c63ff',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'typing-dot': 'typingDot 1.2s ease-in-out infinite',
        'fade-in': 'fadeIn 0.15s ease-out',
        'slide-up': 'slideUp 0.2s ease-out',
      },
      keyframes: {
        typingDot: {
          '0%, 60%, 100%': { transform: 'translateY(0)', opacity: '0.4' },
          '30%': { transform: 'translateY(-4px)', opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
