/**
 * Glass Textarea Component
 * 
 * A reusable glassmorphism textarea with consistent styling.
 * 
 * @package Resources\JS\Components
 */

import InputError from './InputError';
import InputLabel from './InputLabel';

export default function GlassTextarea({
    label,
    name,
    value,
    onChange,
    error,
    required = false,
    placeholder,
    rows = 3,
    className = '',
    ...props
}) {
    return (
        <div>
            {label && (
                <InputLabel htmlFor={name} value={label} required={required} />
            )}
            <textarea
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                rows={rows}
                className={`mt-1 block w-full rounded-lg bg-white/50 backdrop-blur-sm border border-slate-400 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none resize-none shadow-sm ${className}`}
                {...props}
            />
            {error && <InputError message={error} />}
        </div>
    );
}

