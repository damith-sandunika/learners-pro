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
