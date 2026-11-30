/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        radar: {
          primary: '#008AFF',
          'primary-dark': '#006ED4',
          'primary-light': '#4DAAFF',
          dark: '#0B1320',
          surface: '#111A2D',
          card: '#142138',
        },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
