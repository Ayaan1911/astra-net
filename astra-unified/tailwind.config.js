/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'astra-dark': '#070A13',
                'astra-blue': '#0a1628',
                'astra-accent': '#3b82f6',
                'astra-solar': '#e0a554',
                'astra-earth': '#4ecdc4',
                'astra-orbit': '#95e1d3',
            },
            fontFamily: {
                'space': ['Inter', 'sans-serif'],
            },
            backdropBlur: {
                'xs': '2px',
            },
        },
    },
    plugins: [],
}
