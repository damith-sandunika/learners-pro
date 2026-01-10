/**
 * View Notification Modal
 * 
 * Modal for displaying full notification message and marking as read.
 * 
 * @package Resources\JS\Components
 */

import { X, Bell, User, Clock } from 'lucide-react';
import { router } from '@inertiajs/react';
import { useEffect } from 'react';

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

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-300 shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-300 bg-white/60 backdrop-blur-xl rounded-t-2xl sticky top-0">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <Bell className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{notification.title}</h2>
                            {!notification.is_read && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white mt-1">
                                    New
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/50 transition-colors"
                    >
                        <X className="w-5 h-5 text-slate-900" />
                    </button>
                </div>

                {/* Content - Scrollable */}
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1 min-h-0">
                    {/* Sender Info */}
                    <div className="flex items-center space-x-3 mb-6 p-4 rounded-lg bg-white/60 border border-slate-300">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-500 to-slate-600 flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                            <p className="text-xs font-bold text-slate-700 mb-1">From:</p>
                            <p className="text-sm font-bold text-slate-900">
                                {notification.creator?.name || 'System'}
                            </p>
                            <div className="flex items-center space-x-2 mt-2">
                                <p className="text-xs font-bold text-slate-700">Date:</p>
                                <Clock className="w-4 h-4 text-slate-600" />
                                <p className="text-xs font-bold text-slate-900">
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
                    <div className="mb-6">
                        <h3 className="text-sm font-bold text-slate-900 mb-3">Message</h3>
                        <div className="p-4 rounded-lg bg-white/60 border border-slate-300">
                            <p className="text-sm text-slate-900 whitespace-pre-wrap break-words overflow-wrap-anywhere leading-relaxed">
                                {notification.message}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer - Fixed */}
                <div className="flex justify-end p-6 pt-4 border-t border-slate-300 bg-white/60 backdrop-blur-xl flex-shrink-0">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-xl"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

