import { useEffect, useState } from 'react';

/**
 * Loading Overlay Component
 * 
 * A beautiful splash screen with logo and premium colors.
 * Used for initial app load and manual data loading states.
 * 
 * @package Resources\JS\Components
 */
export default function LoadingOverlay({ isVisible = false, message = 'Loading...', branding = null }) {
    const [render, setRender] = useState(isVisible);

    useEffect(() => {
        if (isVisible) setRender(true);
    }, [isVisible]);

    if (!render) return null;

    const defaultLogo = branding?.default_logo_url || '/images/Learners%20pro.png';
    const logoUrl = branding?.logo_url || defaultLogo;
    const brandName = branding?.name || (typeof window !== 'undefined' && window.__BRAND_NAME__) || 'Learners Pro';

    return (
        <div 
            className={`fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900 transition-opacity duration-500 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0'}`}
            onTransitionEnd={() => { if (!isVisible) setRender(false); }}
        >
            {/* Background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-indigo-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-pulse"></div>
                <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-purple-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-pulse" style={{ animationDelay: '1s' }}></div>
            </div>

            <div className="relative z-10 flex flex-col items-center justify-center space-y-8">
                {/* Logo with Animation */}
                <div className="relative w-32 h-32 flex items-center justify-center">
                    <div className="absolute inset-0 bg-white/10 rounded-[2rem] backdrop-blur-md shadow-2xl border border-white/20 animate-pulse"></div>
                    <img 
                        src={logoUrl} 
                        alt={brandName} 
                        className="w-24 h-24 object-contain relative z-10 drop-shadow-xl animate-bounce" 
                        style={{ animationDuration: '2s' }}
                        onError={(e) => {
                            if (!e.target.src.endsWith('/images/Learners%20pro.png')) e.target.src = defaultLogo;
                            else e.target.style.display = 'none';
                        }}
                    />
                    {/* Pulsing Rings */}
                    <div className="absolute w-36 h-36 rounded-full border-4 border-indigo-400/30 animate-ping" style={{ animationDuration: '2s' }}></div>
                    <div className="absolute w-44 h-44 rounded-full border-4 border-purple-400/20 animate-ping" style={{ animationDelay: '400ms', animationDuration: '2s' }}></div>
                </div>

                {/* Loading Text */}
                <div className="text-center">
                    <h2 className="text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-white tracking-tight drop-shadow-sm mb-2">
                        {brandName}
                    </h2>
                    <p className="text-sm font-medium tracking-widest text-indigo-300 uppercase animate-pulse">{message}</p>
                </div>
                
                {/* Animated Dots */}
                <div className="flex items-center space-x-2 mt-4">
                    <div className="w-3 h-3 bg-indigo-400 rounded-full animate-bounce"></div>
                    <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
            </div>
        </div>
    );
}

