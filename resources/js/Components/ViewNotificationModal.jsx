/**
 * View Notification Modal
 * 
 * Modal for displaying full notification message and marking as read.
 * Uses React Portal to ensure proper positioning and prevent parent container interference.
 * Perfectly centered with glassmorphism design.
 * 
 * @package Resources\JS\Components
 */

import { X, Bell, User, Clock } from 'lucide-react';
import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function ViewNotificationModal({ isOpen, onClose, notification }) {
    if (!isOpen || !notification) return null;

    // Mark as read when modal opens
    useEffect(() => {
        if (isOpen && notification && !notification.is_read) {
            router.post(route('notifications.mark-read', notification.id), {}, {
                preserveScroll: true,
                only: ['latestNotifications'],
                onSuccess: () => {
                    // Read status updated via Inertia response
                },
            });
        }
    }, [isOpen, notification?.id, notification?.is_read]);

    // Handle ESC key to close and prevent body scroll
    useEffect(() => {
        if (!isOpen) {
            document.body.style.overflow = 'unset';
            return;
        }

        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    // Use React Portal to render modal at document body level
    // This prevents parent container CSS (transform, overflow, etc.) from affecting positioning
    const modalContent = (
        <>
            {/* Fixed Centered Overlay - Backdrop and Container Combined */}
            <div 
                className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
                onClick={onClose}
                style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
            >
                {/* Inner Glass Container - All Content Inside */}
                <div 
                    className="relative bg-white/80 backdrop-blur-3xl p-8 rounded-[2rem] shadow-2xl w-full max-w-lg border border-white/40 overflow-hidden flex flex-col max-h-[90vh]"
                    onClick={(e) => e.stopPropagation()}
                    style={{ position: 'relative', zIndex: 10001 }}
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6 flex-shrink-0">
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                                <Bell className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="text-2xl font-bold text-slate-900 truncate">{notification.title}</h2>
                                {!notification.is_read && (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white mt-1">
                                        New
                                    </span>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-white/50 transition-colors flex-shrink-0 ml-4"
                            aria-label="Close"
                        >
                            <X className="w-6 h-6 text-slate-900" />
                        </button>
                    </div>

                    {/* Content - Scrollable */}
                    <div className="flex-1 overflow-y-auto min-h-0 space-y-6 pr-2 custom-scrollbar">
                        {/* Sender Info */}
                        <div className="flex items-start space-x-4 p-4 rounded-xl bg-white/60 border border-slate-300">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-500 to-slate-600 flex items-center justify-center flex-shrink-0">
                                <User className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-900 mb-2">From:</p>
                                <p className="text-base font-bold text-slate-900 mb-3">
                                    {notification.creator?.name || 'System'}
                                </p>
                                <div className="flex items-center space-x-2">
                                    <Clock className="w-4 h-4 text-slate-900 flex-shrink-0" />
                                    <p className="text-sm font-bold text-slate-900">
                                        {new Date(notification.created_at).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Full Message */}
                        <div>
                            <h3 className="text-base font-bold text-slate-900 mb-3">Message</h3>
                            <div className="p-6 rounded-xl bg-white/60 border border-slate-300">
                                <p className="text-base font-semibold text-slate-900 whitespace-pre-wrap break-words overflow-wrap-anywhere leading-relaxed">
                                    {notification.message}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer - Fixed at Bottom */}
                    <div className="flex justify-end pt-6 mt-6 border-t border-slate-300 flex-shrink-0">
                        <button
                            onClick={onClose}
                            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </>
    );

    // Render modal using React Portal to document.body
    // This ensures it's not affected by parent container CSS
    return createPortal(modalContent, document.body);
}
