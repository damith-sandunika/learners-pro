/**
 * Loading Overlay Component
 * 
 * A reusable loading overlay with a driving car animation.
 * Used during page navigation and data fetching.
 * 
 * @package Resources\JS\Components
 */

import { Car } from 'lucide-react';

export default function LoadingOverlay({ isVisible = false, message = 'Loading...' }) {
    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/40 backdrop-blur-md">
            <div className="flex flex-col items-center justify-center space-y-6">
                {/* Driving Car Animation */}
                <div className="relative w-24 h-24 flex items-center justify-center">
                    {/* Car Icon with Animation */}
                    <div className="absolute animate-drive">
                        <Car className="w-16 h-16 text-slate-900" strokeWidth={2.5} fill="currentColor" />
                    </div>
                    {/* Pulsing Ring Effect */}
                    <div className="absolute w-24 h-24 rounded-full border-4 border-indigo-500/30 animate-ping"></div>
                    <div className="absolute w-20 h-20 rounded-full border-4 border-indigo-500/20 animate-ping animation-delay-200"></div>
                </div>

                {/* Loading Text */}
                <div className="text-center">
                    <p className="text-xl font-bold text-slate-900 mb-2">{message}</p>
                    <p className="text-sm font-semibold text-slate-700">Sisira Driving Training School</p>
                </div>

                {/* Animated Dots */}
                <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-slate-900 rounded-full animate-bounce"></div>
                    <div className="w-3 h-3 bg-slate-900 rounded-full animate-bounce animation-delay-150"></div>
                    <div className="w-3 h-3 bg-slate-900 rounded-full animate-bounce animation-delay-300"></div>
                </div>
            </div>
        </div>
    );
}

