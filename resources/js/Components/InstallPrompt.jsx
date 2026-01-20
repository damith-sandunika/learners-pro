import { useState, useEffect } from 'react';
import { X, Download, Smartphone } from 'lucide-react';
import { showInstallPrompt, isAppInstalled } from '../pwa';

export default function InstallPrompt() {
    const [showPrompt, setShowPrompt] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        // Check if already installed
        if (isAppInstalled()) {
            setIsInstalled(true);
            return;
        }

        // Listen for install prompt availability
        const handleInstallAvailable = () => {
            setShowPrompt(true);
        };

        window.addEventListener('pwa-install-available', handleInstallAvailable);

        // Check on mount if prompt is already available
        if (window.deferredPrompt) {
            setShowPrompt(true);
        }

        return () => {
            window.removeEventListener('pwa-install-available', handleInstallAvailable);
        };
    }, []);

    const handleInstall = async () => {
        const accepted = await showInstallPrompt();
        if (accepted) {
            setShowPrompt(false);
        }
    };

    const handleDismiss = () => {
        setShowPrompt(false);
        // Store dismissal in localStorage to not show again for 7 days
        localStorage.setItem('pwa-install-dismissed', new Date().toISOString());
    };

    // Don't show if already installed or if dismissed recently
    if (isInstalled || !showPrompt) {
        return null;
    }

    const dismissedDate = localStorage.getItem('pwa-install-dismissed');
    if (dismissedDate) {
        const daysSinceDismissed = (new Date() - new Date(dismissedDate)) / (1000 * 60 * 60 * 24);
        if (daysSinceDismissed < 7) {
            return null;
        }
    }

    // Only show on mobile devices
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (!isMobile) {
        return null;
    }

    return (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-slide-up">
            <div className="bg-white/90 backdrop-blur-xl border border-slate-300 shadow-2xl rounded-2xl p-4 md:p-6">
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                            <Smartphone className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900">Install Our App</h3>
                            <p className="text-xs text-slate-700 mt-1">
                                Get quick access and push notifications
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={handleDismiss}
                        className="text-slate-400 hover:text-slate-600 transition-colors"
                        aria-label="Dismiss"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
                <div className="flex space-x-2">
                    <button
                        onClick={handleInstall}
                        className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        <span>Install</span>
                    </button>
                    <button
                        onClick={handleDismiss}
                        className="px-4 py-2 text-slate-700 hover:text-slate-900 font-semibold text-sm transition-colors"
                    >
                        Later
                    </button>
                </div>
            </div>
        </div>
    );
}

