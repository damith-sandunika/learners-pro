import { Link, usePage } from '@inertiajs/react';

/**
 * Guest Layout
 * 
 * Layout for unauthenticated pages (Login, Register, etc.)
 * Premium Light Glass Theme with custom logo, dot pattern and glowing orbs.
 */
export default function GuestLayout({ children }) {
    const branding = usePage()?.props?.branding;
    const defaultLogo = branding?.default_logo_url || '/images/Learners%20pro.png';
    const logoUrl = branding?.logo_url || defaultLogo;
    const brandName = branding?.name || 'Learners Pro';
    
    return (
        <div className="relative min-h-screen flex flex-col sm:justify-center items-center pt-10 sm:pt-0 overflow-hidden bg-slate-50">
            {/* Modern Dot Pattern Background */}
            <div className="absolute inset-0 z-0 h-full w-full bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px] opacity-70"></div>
            
            {/* Colorful Glowing Orbs */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/30 blur-[120px] pointer-events-none z-0"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/30 blur-[120px] pointer-events-none z-0"></div>
            <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-pink-400/20 blur-[100px] pointer-events-none z-0"></div>

            {/* Logo area */}
            <div className="z-10 flex flex-col items-center mb-8">
                <Link href="/" className="flex flex-col items-center group transition-transform duration-300 hover:scale-105">
                    <div className="w-28 h-28 mb-4 rounded-[2rem] bg-white shadow-[0_8px_30px_rgb(0,0,0,0.12)] p-4 border border-white flex items-center justify-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50 to-transparent"></div>
                        <img 
                            src={logoUrl} 
                            alt={brandName} 
                            className="w-full h-full object-contain relative z-10 drop-shadow-sm" 
                            onError={(e) => {
                                if (!e.target.src.endsWith('/images/Learners%20pro.png')) e.target.src = defaultLogo;
                                else e.target.style.display = 'none';
                            }}
                        />
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight text-center drop-shadow-sm">
                        {brandName}
                    </h1>
                    <p className="mt-2 text-sm font-bold text-indigo-600 tracking-widest uppercase">
                        Management System
                    </p>
                </Link>
            </div>

            {/* Main Content Card - Glassmorphism */}
            <div className="z-10 w-full sm:max-w-[420px] px-8 py-8 bg-white/80 backdrop-blur-2xl shadow-[0_20px_50px_rgba(8,_112,_184,_0.07)] border border-white/50 rounded-[2rem] relative">
                <div className="absolute inset-0 bg-gradient-to-b from-white/60 to-transparent rounded-[2rem] pointer-events-none"></div>
                <div className="relative z-10">
                    {children}
                </div>
            </div>
        </div>
    );
}
