/**
 * Glass Button Component
 * 
 * A reusable glassmorphism button with consistent styling.
 * 
 * @package Resources\JS\Components
 */

export default function GlassButton({
    children,
    type = 'button',
    variant = 'primary',
    className = '',
    disabled = false,
    ...props
}) {
    const variants = {
        primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
        success: 'bg-green-600 hover:bg-green-700 text-white',
        danger: 'bg-red-600 hover:bg-red-700 text-white',
        secondary: 'bg-white/60 hover:bg-white/70 text-slate-900 border border-white/40',
    };

    return (
        <button
            type={type}
            disabled={disabled}
            className={`inline-flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl backdrop-blur-sm disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}

