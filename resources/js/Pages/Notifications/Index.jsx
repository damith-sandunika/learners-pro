import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Bell, BellRing, Check, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import CreateNotificationModal from '@/Components/CreateNotificationModal';
import { subscribeToPushNotifications } from '@/pwa';

export default function Index({ notifications }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [filter, setFilter] = useState('all');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [pushStatus, setPushStatus] = useState(
        typeof Notification !== 'undefined' ? Notification.permission : 'default'
    );

    const handleEnablePush = async () => {
        const sub = await subscribeToPushNotifications();
        if (typeof Notification !== 'undefined') setPushStatus(Notification.permission);
        if (sub) router.reload({ only: ['latestNotifications'] });
    };

    const handleMarkRead = (id) => {
        router.post(route('notifications.mark-read', id), {}, { preserveScroll: true });
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this notification?')) {
            router.delete(route('notifications.destroy', id), { preserveScroll: true });
        }
    };

    const rows = (notifications?.data || []).filter((n) => (filter === 'unread' ? !n.is_read : true));

    const headerActions = user?.is_saas_admin ? (
        <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
        >
            <Plus className="w-4 h-4" />
            <span>Broadcast Notification</span>
        </button>
    ) : null;

    return (
        <AuthenticatedLayout
            pageTitle="Notifications Center"
            pageSubtitle="System announcements, alerts, and push notification settings"
            headerActions={headerActions}
        >
            <Head title="Notifications Center" />

            <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${pushStatus === 'granted' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                            <BellRing className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-slate-900">Browser Push Notifications</h3>
                            <p className="text-xs text-slate-500 font-medium">
                                {pushStatus === 'granted'
                                    ? 'Push notifications are enabled on this device.'
                                    : 'Enable real-time alerts for announcements, expirations, and reminders.'}
                            </p>
                        </div>
                    </div>
                    {pushStatus === 'granted' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4" /> Enabled
                        </span>
                    ) : (
                        <button
                            type="button"
                            onClick={handleEnablePush}
                            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all"
                        >
                            Enable Notifications
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {['all', 'unread'].map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setFilter(tab)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                                filter === tab
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                        >
                            {tab === 'all' ? 'All Notifications' : 'Unread Only'}
                        </button>
                    ))}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
                    {rows.length === 0 ? (
                        <div className="p-12 text-center">
                            <Bell className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <p className="text-sm font-bold text-slate-700">No notifications found</p>
                            <p className="text-xs text-slate-400 mt-1">You are all caught up.</p>
                        </div>
                    ) : (
                        rows.map((n) => (
                            <div key={n.id} className={`p-5 flex items-start justify-between gap-4 transition-colors ${!n.is_read ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'}`}>
                                <div className="flex items-start gap-3 min-w-0">
                                    <span className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${!n.is_read ? 'bg-blue-600' : 'bg-slate-200'}`} />
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h4 className="text-sm font-black text-slate-900">{n.title}</h4>
                                            {(n.target_roles || []).map((role) => (
                                                <span key={role} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                                                    {role}
                                                </span>
                                            ))}
                                        </div>
                                        <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{n.message}</p>
                                        <p className="text-[11px] font-bold text-slate-400 mt-2">
                                            {n.creator?.name || 'System'} • {new Date(n.created_at).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    {!n.is_read && (
                                        <button
                                            type="button"
                                            onClick={() => handleMarkRead(n.id)}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors"
                                        >
                                            <Check className="w-3.5 h-3.5" /> Mark Read
                                        </button>
                                    )}
                                    {user?.is_saas_admin && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(n.id)}
                                            className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {notifications?.links && notifications.links.length > 3 && (
                    <div className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-5 py-3">
                        <span className="text-xs font-bold text-slate-500">
                            Showing {notifications.from} to {notifications.to} of {notifications.total}
                        </span>
                        <div className="flex gap-1.5">
                            {notifications.links.map((link, idx) => (
                                <Link
                                    key={idx}
                                    href={link.url || '#'}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                                        link.active ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                                    } ${!link.url ? 'opacity-40 pointer-events-none' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {user?.is_saas_admin && (
                <CreateNotificationModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} />
            )}
        </AuthenticatedLayout>
    );
}
