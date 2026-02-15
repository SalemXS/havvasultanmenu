import type { Config } from 'tailwindcss';

const config: Config = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#faf5f0',
                    100: '#f0e6d8',
                    200: '#e0ccb0',
                    300: '#cead82',
                    400: '#c0935e',
                    500: '#b37d44',
                    600: '#9a6638',
                    700: '#7d4f30',
                    800: '#67412c',
                    900: '#563727',
                    950: '#2f1c13',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
};

export default config;
