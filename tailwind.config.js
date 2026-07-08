import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                brand: {
                    navy: "#032b56",
                    maroon: "#930302",
                    'navy-light': "#073a6a",
                    'maroon-light': "#e12525ff",
                    'navy-soft': "#f1f5f9",
                    'maroon-soft': "#fef2f2",
                }
            },
            keyframes: {
                drive: {
                    '0%': { transform: 'translateX(-30px) rotate(-5deg)' },
                    '50%': { transform: 'translateX(30px) rotate(5deg)' },
                    '100%': { transform: 'translateX(-30px) rotate(-5deg)' },
                },
            },
            animation: {
                drive: 'drive 2s ease-in-out infinite',
            },
        },
    },

    plugins: [forms],
};
