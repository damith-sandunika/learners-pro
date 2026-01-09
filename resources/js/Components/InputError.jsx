/**
 * Input Error Component
 * 
 * Displays validation error messages in dark red for high visibility.
 * 
 * @package Resources\JS\Components
 */
export default function InputError({ message, className = '', ...props }) {
    return message ? (
        <p
            {...props}
            className={'mt-1 text-sm font-medium text-red-700 dark:text-red-500 ' + className}
        >
            {message}
        </p>
    ) : null;
}
