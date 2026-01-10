import { Link } from '@inertiajs/react';
import { Car } from 'lucide-react';

/**
 * Guest Layout
 * 
 * Layout for unauthenticated pages (Login, Register, etc.)
 * Uses Light Glass Theme with dark text.
 * 
 * @package Resources\JS\Layouts
 */
export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 pt-6 sm:pt-0">
            {/* Company Logo */}
            <div className="mb-8">
                <Link href="/" className="flex items-center space-x-3">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                        <Car className="w-8 h-8 text-white" />
                    </div>
                    <div className="text-left">
                        <h1 className="text-2xl font-bold text-slate-900">Sisira Driving Training School</h1>
                        <p className="text-sm text-slate-900 font-semibold">Professional Driver Education</p>
                    </div>
                </Link>
            </div>

            {/* Main Content Card - Light Glass Theme */}
            <div className="w-full overflow-hidden bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg rounded-2xl px-6 py-6 sm:max-w-md">
                {children}
            </div>
        </div>
    );
}
