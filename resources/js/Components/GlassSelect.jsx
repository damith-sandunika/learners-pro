/**
 * Glass Select Component
 * 
 * A reusable glassmorphism select dropdown with consistent styling.
 * 
 * @package Resources\JS\Components
 */

import InputError from './InputError';
import InputLabel from './InputLabel';

export default function GlassSelect({
    label,
    name,
    value,
    onChange,
    error,
    required = false,
    options = [],
    className = '',
    ...props
}) {
    return (
        <div>
            {label && (
                <InputLabel htmlFor={name} value={label} required={required} />
            )}
            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                className={`mt-1 block w-full rounded-lg bg-white/50 backdrop-blur-sm border border-slate-400 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm ${className}`}
                {...props}
            >
                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                        className="bg-white text-slate-900"
                    >
                        {option.label}
                    </option>
                ))}
            </select>
            {error && <InputError message={error} />}
        </div>
    );
}

