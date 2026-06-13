/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                swarm: { 50: '#eef4ff', 100: '#dbe7ff', 500: '#3b6df0', 600: '#2d57cc', 700: '#234aa8' }
            }
        }
    },
    plugins: []
};
