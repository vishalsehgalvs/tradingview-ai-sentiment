/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        panel: {
          bg: '#0d1117',
          card: '#161b22',
          border: '#30363d',
          text: '#c9d1d9',
          muted: '#8b949e',
        },
        signal: {
          strong_buy: '#39d353',
          buy: '#26a641',
          neutral: '#e3b341',
          sell: '#f85149',
          strong_sell: '#da3633',
        },
      },
    },
  },
  plugins: [],
};
