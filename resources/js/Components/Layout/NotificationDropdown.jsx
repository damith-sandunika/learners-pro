import { Link, router } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';
import { Bell, Trash2, Plus, ArrowUpRight } from 'lucide-react';
import ViewNotificationModal from '@/Components/ViewNotificationModal';
import CreateNotificationModal from '@/Components/CreateNotificationModal';
import { resolveRoute } from '@/Components/Layout/navigation';

export default function NotificationDropdown({ notifications = [], user }) {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        if (dropdownOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [dropdownOpen]);

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const handleViewNotification = (notification) => {
        setSelectedNotification(notification);
        setShowNotificationModal(true);
        setDropdownOpen(false);
    };

    const handleDeleteNotification = (e, notificationId) => {
        e.stopPropagation();
        if (confirm('Are you sure you want to delete this notification?')) {
            router.delete(route('notifications.destroy', notificationId), {
                preserveScroll: true,
                onSuccess: () => router.reload({ only: ['latestNotifications'] }),
            });
        }
    };

    return (
        <>
            <div className="relative" ref={dropdownRef}>
                <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className={`relative p-2 rounded-xl border transition-all flex items-center justify-center ${
                        dropdownOpen
                            ? 'bg-blue-50 text-blue-600 border-blue-200'
                            : 'text-slate-500 hover:text-blue-600 hover:bg-slate-100/80 border-transparent'
                    }`}
                    title="Notifications"
                >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white shadow-sm animate-pulse" />
                    )}
                </button>

                {dropdownOpen && (
                    <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl shadow-xl border border-slate-200/80 bg-white/95 backdrop-blur-xl z-50 overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                            <div className="flex items-center space-x-2">
                                <span className="w-2 h-2 rounded-full bg-blue-600" />
                                <h3 className="text-sm font-black text-slate-800">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold">
                                        {unreadCount} new
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1.5">
                                {user?.is_saas_admin && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setShowCreateModal(true); setDropdownOpen(false); }}
                                        className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
                                        title="Broadcast Notification"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                )}
                                <Link
                                    href={resolveRoute('notifications.index')}
                                    onClick={() => setDropdownOpen(false)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:text-blue-700 hover:bg-slate-100 transition-colors"
                                >
                                    <span>View All</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                </Link>
                            </div>
                        </div>

                        <div className="overflow-y-auto custom-scrollbar max-h-[320px]">
                            {notifications?.length > 0 ? (
                                <div className="divide-y divide-slate-100">
                                    {notifications.map((notification) => (
                                        <div key={notification.id} className={`p-4 transition-colors hover:bg-slate-50 ${!notification.is_read ? 'bg-blue-50/40' : ''}`}>
                                            <div className="flex items-start space-x-3">
                                                {!notification.is_read && <div className="w-2 h-2 rounded-full bg-blue-600 mt-2 flex-shrink-0" />}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between mb-1">
                                                        <p className={`text-sm ${!notification.is_read ? 'font-black text-slate-900' : 'font-bold text-slate-700'} truncate`}>
                                                            {notification.title}
                                                        </p>
                                                        {user?.is_saas_admin && (
                                                            <button onClick={(e) => handleDeleteNotification(e, notification.id)} className="p-1 rounded hover:bg-rose-100 transition-colors flex-shrink-0 ml-2">
                                                                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-slate-600 font-medium line-clamp-2 mb-2">{notification.message}</p>
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-[10px] font-bold text-slate-400">
                                                            {notification.creator?.name || 'System'} • {new Date(notification.created_at).toLocaleDateString()}
                                                        </p>
                                                        <button onClick={() => handleViewNotification(notification)} className="text-xs font-bold text-blue-600 hover:text-blue-700">
                                                            View
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-8 text-center">
                                    <Bell className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                                    <p className="text-sm font-bold text-slate-500">No notifications</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <ViewNotificationModal
                isOpen={showNotificationModal}
                onClose={() => { setShowNotificationModal(false); setSelectedNotification(null); router.reload({ only: ['latestNotifications'] }); }}
                notification={selectedNotification}
            />
            {user?.is_saas_admin && (
                <CreateNotificationModal
                    isOpen={showCreateModal}
                    onClose={() => { setShowCreateModal(false); router.reload({ only: ['latestNotifications'] }); }}
                />
            )}
        </>
    );
}
