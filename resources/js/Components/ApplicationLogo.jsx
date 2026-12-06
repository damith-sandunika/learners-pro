import { usePage } from '@inertiajs/react';

export default function ApplicationLogo({ className = '', ...props }) {
    const branding = usePage()?.props?.branding;
    const defaultLogo = branding?.default_logo_url || '/images/Learners%20pro.png';
    const logoUrl = branding?.logo_url || defaultLogo;

    return (
        <img
            src={logoUrl}
            alt={branding?.name || 'Learners Pro'}
            className={`object-contain ${className}`}
            onError={(e) => {
                if (!e.target.src.endsWith('/images/Learners%20pro.png')) {
                    e.target.src = defaultLogo;
                }
            }}
            {...props}
        />
    );
}
