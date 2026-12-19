/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // identidade do projeto (logotipo): creme, sol e terra
        creme: { 50: '#FFFCF4', 100: '#FEF6DF', 200: '#FBEBC4', 300: '#F4DBA0' },
        sol: { 50: '#FFF9E6', 100: '#FEF0C3', 200: '#FDE18A', 300: '#FBD052', 400: '#F7C21E', 500: '#F2B705', 600: '#CC9A00', 700: '#9E7700' },
        terra: { 50: '#F9F2EC', 100: '#F0E1D4', 200: '#E0C3AC', 300: '#C49A7C', 400: '#9C6E50', 500: '#7A4A30', 600: '#5E3420', 700: '#4A2312', 800: '#3A1A0D', 900: '#2A1208' },
      },
      fontFamily: {
        titulo: ['"Baloo 2"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
