import { router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function PageTitleBanner({ title, subtitle, actions, backHref = null }) {
    if (!title && !actions) return null;

    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
    const showBack = currentPath !== '/dashboard' && currentPath !== '/';

    const handleBack = () => {
        if (backHref) {
            router.visit(backHref);
            return;
        }
        if (typeof window !== 'undefined' && window.history.length > 1) {
            window.history.back();
        } else {
            router.visit('/dashboard');
        }
    };

    return (
        <div className="mb-4 relative z-20 w-full">
            <div className="bg-white rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 shadow-sm border border-slate-200/90 relative flex items-center justify-between gap-3 overflow-hidden">
                <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
                    <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-blue-50/80 to-transparent" />
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center opacity-50">
                        <div className="w-20 h-20 bg-blue-100/60 rotate-45 translate-x-10 rounded-lg" />
                        <div className="w-28 h-28 bg-blue-200/50 rotate-45 translate-x-5 -ml-6 rounded-xl" />
                        <div className="w-36 h-36 bg-blue-300/40 rotate-45 -ml-10 rounded-2xl" />
                    </div>
                </div>

                <div className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
                    {showBack && (
                        <button
                            type="button"
                            onClick={handleBack}
                            title="Go Back"
                            aria-label="Go Back"
                            className="p-1.5 sm:p-2 min-w-[34px] min-h-[34px] rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-blue-600 border border-slate-200/80 shadow-xs transition-all flex items-center justify-center shrink-0 active:scale-95 group"
                        >
                            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
                        </button>
                    )}
                    <div className="min-w-0">
                        <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-tight truncate">
                            {title}
                        </h1>
                        {subtitle && (
                            <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5 truncate">
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>

                {actions && (
                    <div className="relative z-10 hidden md:flex items-center gap-2 shrink-0">
                        {actions}
                    </div>
                )}
            </div>

            {actions && (
                <div className="mt-2.5 md:hidden w-full flex flex-wrap items-center justify-end gap-2">
                    {actions}
                </div>
            )}
        </div>
    );
}
