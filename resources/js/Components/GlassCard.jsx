/**
 * Glass Card Component
 * 
 * A reusable glassmorphism card container with consistent styling.
 * 
 * @package Resources\JS\Components
 */

export default function GlassCard({ children, className = '', ...props }) {
    return (
        <div
            className={`rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}

