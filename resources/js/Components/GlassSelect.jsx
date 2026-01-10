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
                className={`mt-1 block w-full rounded-lg bg-white/60 backdrop-blur-xl border border-slate-300 text-slate-900 font-bold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm px-4 py-2 ${className}`}
                {...props}
            >
                {options.map((option) => (
                    <option
                        key={option.value}
                        value={option.value}
                        className="bg-white text-slate-900 font-bold"
                    >
                        {option.label}
                    </option>
                ))}
            </select>
            {error && <InputError message={error} />}
        </div>
    );
}

