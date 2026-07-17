/**
 * Glass Input Component
 * 
 * A reusable glassmorphism input field with consistent styling.
 * 
 * @package Resources\JS\Components
 */

import InputError from './InputError';
import InputLabel from './InputLabel';

export default function GlassInput({
    label,
    name,
    type = 'text',
    value,
    onChange,
    error,
    required = false,
    placeholder,
    className = '',
    helpText,
    ...props
}) {
    return (
        <div>
            {label && (
                <InputLabel htmlFor={name} value={label} required={required} />
            )}
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`mt-1 block w-full rounded-lg bg-white/50 backdrop-blur-sm border border-slate-400 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm ${className}`}
                {...props}
            />
            {helpText && !error && (
                <p className="mt-1 text-[11px] text-slate-500 font-medium leading-tight">{helpText}</p>
            )}
            {error && <InputError message={error} />}
        </div>
    );
}

