import { useState, useEffect } from 'react';
import { Bell, X, CheckCircle } from 'lucide-react';
import { getAndSaveFcmToken } from '../firebase-messaging';

export default function NotificationPermissionPrompt({ userId }) {
    const [showPrompt, setShowPrompt] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [permissionStatus, setPermissionStatus] = useState(null);

    useEffect(() => {
        if (!userId) return;

        // Check if prompt was already shown (prevents spam)
        const promptShown = localStorage.getItem('notification_prompt_shown');
        if (promptShown === 'true') {
            return;
        }

        // Check if already dismissed
        const dismissed = localStorage.getItem('notification-prompt-dismissed');
        if (dismissed) {
            const dismissedDate = new Date(dismissed);
            const daysSinceDismissed = (new Date() - dismissedDate) / (1000 * 60 * 60 * 24);
            // Show again after 7 days if permission not granted
            if (daysSinceDismissed < 7 && Notification.permission === 'granted') {
                localStorage.setItem('notification_prompt_shown', 'true');
                return;
            }
            if (daysSinceDismissed < 7) {
                localStorage.setItem('notification_prompt_shown', 'true');
                return;
            }
        }

        // Check notification permission status
        if ('Notification' in window) {
            if (Notification.permission === 'default') {
                setShowPrompt(true);
                setPermissionStatus('default');
            } else if (Notification.permission === 'granted') {
                setPermissionStatus('granted');
            } else {
                setPermissionStatus('denied');
            }
        }
    }, [userId]);

    const handleEnableNotifications = async () => {
        setIsLoading(true);
        try {
            const token = await getAndSaveFcmToken(userId);
            if (token) {
                setPermissionStatus('granted');
                setShowPrompt(false);
                localStorage.setItem('notification-prompt-dismissed', new Date().toISOString());
                localStorage.setItem('notification_prompt_shown', 'true');
            } else {
                setPermissionStatus('denied');
                localStorage.setItem('notification_prompt_shown', 'true');
            }
        } catch (error) {
            console.error('Failed to enable notifications:', error);
            setPermissionStatus('denied');
            localStorage.setItem('notification_prompt_shown', 'true');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDismiss = () => {
        setShowPrompt(false);
        localStorage.setItem('notification-prompt-dismissed', new Date().toISOString());
        localStorage.setItem('notification_prompt_shown', 'true');
    };

    if (!showPrompt || permissionStatus === 'granted' || permissionStatus === 'denied') {
        return null;
    }

    return (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 animate-slide-up">
            <div className="bg-white/90 backdrop-blur-xl border border-slate-300 shadow-2xl rounded-2xl p-4 md:p-6">
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-indigo-100 rounded-lg">
                            <Bell className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-900">Enable Notifications</h3>
                            <p className="text-xs text-slate-700 mt-1">
                                Get instant updates about your driving school activities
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

                <div className="space-y-2 text-sm text-slate-900 mb-4">
                    <div className="flex items-start space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Exam and trial reminders</span>
                    </div>
                    <div className="flex items-start space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Important announcements</span>
                    </div>
                    <div className="flex items-start space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span>Maintenance alerts</span>
                    </div>
                </div>

                <div className="flex space-x-2">
                    <button
                        onClick={handleEnableNotifications}
                        disabled={isLoading}
                        className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg font-bold text-sm transition-colors"
                    >
                        {isLoading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>Enabling...</span>
                            </>
                        ) : (
                            <>
                                <Bell className="w-4 h-4" />
                                <span>Enable Notifications</span>
                            </>
                        )}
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

