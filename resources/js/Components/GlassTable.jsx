/**
 * Glass Table Component
 * 
 * A reusable glassmorphism table with consistent styling.
 * 
 * @package Resources\JS\Components
 */

export default function GlassTable({ children, className = '' }) {
    return (
        <div className="overflow-x-auto">
            <table className={`min-w-full divide-y divide-white/20 dark:divide-gray-700 ${className}`}>
                {children}
            </table>
        </div>
    );
}

/**
 * Glass Table Header Component
 */
export function GlassTableHeader({ children, className = '' }) {
    return (
        <thead className={`bg-white/40 dark:bg-gray-900/40 backdrop-blur-sm ${className}`}>
            {children}
        </thead>
    );
}

/**
 * Glass Table Body Component
 */
export function GlassTableBody({ children, className = '' }) {
    return (
        <tbody className={`bg-white/20 divide-y divide-white/20 dark:bg-gray-800/20 dark:divide-gray-700 ${className}`}>
            {children}
        </tbody>
    );
}

/**
 * Glass Table Row Component
 */
export function GlassTableRow({ children, className = '', onClick }) {
    return (
        <tr
            className={`hover:bg-white/30 dark:hover:bg-gray-700/30 transition-colors ${className}`}
            onClick={onClick}
        >
            {children}
        </tr>
    );
}

