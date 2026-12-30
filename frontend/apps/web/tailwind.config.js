/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Manrope"', 'system-ui', 'sans-serif'],
      },
      colors: {
        eco: {
          forest: '#084c2e',
          deep: '#073c26',
          emerald: '#16803c',
          leaf: '#2da426',
          bright: '#52c41a',
          lime: '#78ea4e',
          mint: '#eaf7ef',
          pale: '#f3fbf7',
          ink: '#0d2329',
          slate: '#375056',
          border: '#dcebe2',
        },
      },
      boxShadow: {
        'eco-card': '0 10px 30px -10px rgba(8, 76, 46, 0.10), 0 2px 8px rgba(8, 76, 46, 0.04)',
        'eco-hover': '0 20px 40px -14px rgba(16, 128, 60, 0.18), 0 6px 16px rgba(8, 76, 46, 0.06)',
        'eco-glass': '0 16px 38px -12px rgba(8, 76, 46, 0.16), 0 4px 12px rgba(13, 35, 41, 0.06)',
        'eco-btn': '0 10px 24px -8px rgba(8, 76, 46, 0.42)',
      },
    },
  },
  plugins: [],
};
