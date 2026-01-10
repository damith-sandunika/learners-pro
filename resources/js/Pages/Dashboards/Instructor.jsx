/**
 * Instructor Dashboard
 * 
 * Training-focused dashboard showing schedule, attendance, and logbook access.
 * 
 * @package Resources\JS\Pages\Dashboards
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import SessionProgressModal from '@/Components/SessionProgressModal';
import ViewNotificationModal from '@/Components/ViewNotificationModal';
import { Calendar, Clock, User, Car, CheckCircle, XCircle, BookOpen, GraduationCap, ClipboardList, Bell, Trash2 } from 'lucide-react';

export default function Instructor({ todaySessions, upcomingSessions, latestNotifications = [] }) {
    const [selectedSession, setSelectedSession] = useState(null);
    const [showProgressModal, setShowProgressModal] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isAdmin = user?.is_super_admin || user?.is_branch_manager || false;
    /**
     * Format time
     */
    const formatTime = (time) => {
        if (!time) return '-';
        const [hours, minutes] = time.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    /**
     * Handle attendance marking
     */
    const handleMarkAttendance = (sessionId, isPresent) => {
        router.patch(route('sessions.update', sessionId), {
            is_present: isPresent,
            status: 'Completed', // Mark as completed when attendance is marked
        }, {
            preserveScroll: true,
            onSuccess: () => {
                // Refresh the page data to sync attendance immediately
                router.reload({ only: ['todaySessions'] });
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                        <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">Today's Practical Sessions</h1>
                        <p className="text-sm font-medium text-slate-700">Sisira Driving Training School</p>
                    </div>
                </div>
            }
        >
            <Head title="Instructor Dashboard - Sisira Driving Training School" />

            <div className="space-y-6">
                {/* Notification Center Widget - TOP PRIORITY */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
                                <Bell className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Notification Center</h2>
                                <p className="text-xs text-slate-700">Latest notices</p>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2 max-h-[350px] overflow-y-auto custom-scrollbar">
                        {latestNotifications && latestNotifications.length > 0 ? (
                            latestNotifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`py-3 px-3 rounded-lg border transition-all ${
                                        !notification.is_read
                                            ? 'bg-blue-50/60 border-blue-300 hover:bg-blue-50/80'
                                            : 'bg-white/40 border-slate-300 hover:bg-white/60'
                                    }`}
                                >
                                    <div className="flex items-start space-x-2">
                                        {!notification.is_read && (
                                            <div className="w-2 h-2 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center space-x-2 mb-1">
                                                <p className="text-sm font-bold text-slate-900 truncate">
                                                    {notification.title}
                                                </p>
                                                {!notification.is_read && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-600 text-white flex-shrink-0">
                                                        New
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-700 line-clamp-2">
                                                {notification.message}
                                            </p>
                                                <p className="text-xs font-bold text-slate-900 mt-1">
                                                    {notification.creator?.name || 'System'} • {new Date(notification.created_at).toLocaleDateString()} {new Date(notification.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                        </div>
                                        <div className="flex items-center space-x-1 flex-shrink-0">
                                            <button
                                                onClick={() => {
                                                    setSelectedNotification(notification);
                                                    setShowNotificationModal(true);
                                                }}
                                                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                                                    !notification.is_read
                                                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                                        : 'bg-indigo-600/70 hover:bg-indigo-700/80 text-white/90'
                                                }`}
                                                title="View Notification"
                                            >
                                                View
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-4 text-center">
                                <p className="text-sm font-medium text-slate-600">No new notifications</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Today's Sessions */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                                <Calendar className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">Today's Sessions</h2>
                                <p className="text-sm text-slate-700">{formatDate(new Date())}</p>
                            </div>
                        </div>
                    </div>

                    {todaySessions && todaySessions.length > 0 ? (
                        <div className="space-y-4">
                            {todaySessions.map((session) => (
                                    <div
                                        key={session.id}
                                        className="bg-white/60 backdrop-blur-xl border border-white/40 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
                                    >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-3 mb-3">
                                                <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center">
                                                    <GraduationCap className="w-6 h-6 text-indigo-600" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-slate-900">
                                                        {session.student?.full_name || 'Unknown Student'}
                                                    </h3>
                                                    <p className="text-sm font-bold text-slate-900">
                                                        {session.student?.license_category || 'N/A'} • {session.student?.phone || 'N/A'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                <div className="flex items-center space-x-2 text-slate-700">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="font-medium text-slate-900">
                                                        {formatTime(session.start_time)} - {formatTime(session.end_time)}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-2 text-slate-700">
                                                    <Car className="w-4 h-4" />
                                                    <span className="font-medium text-slate-900">
                                                        {session.vehicle?.vehicle_number || 'N/A'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Status Badge */}
                                            <div className="mt-4">
                                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                                                    session.status === 'Completed'
                                                        ? 'bg-green-100 text-green-800 border border-green-300'
                                                        : session.status === 'Canceled'
                                                        ? 'bg-red-100 text-red-800 border border-red-300'
                                                        : 'bg-blue-100 text-blue-800 border border-blue-300'
                                                }`}>
                                                    {session.status || 'Scheduled'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Attendance Actions */}
                                        <div className="ml-4 flex flex-col space-y-2 min-w-[140px]">
                                            {session.status === 'Scheduled' && (session.is_present === null || session.is_present === undefined) && (
                                                <>
                                                    <button
                                                        onClick={() => handleMarkAttendance(session.id, true)}
                                                        className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                        <span>Mark Present</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleMarkAttendance(session.id, false)}
                                                        className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                                    >
                                                        <XCircle className="w-4 h-4" />
                                                        <span>Mark Absent</span>
                                                    </button>
                                                </>
                                            )}
                                            {(session.is_present !== null && session.is_present !== undefined) && (
                                                <span className={`inline-flex items-center justify-center space-x-2 px-3 py-2 rounded-lg text-sm font-semibold ${
                                                    session.is_present
                                                        ? 'bg-green-100 text-green-800 border border-green-300'
                                                        : 'bg-red-100 text-red-800 border border-red-300'
                                                }`}>
                                                    {session.is_present ? (
                                                        <>
                                                            <CheckCircle className="w-4 h-4" />
                                                            <span>Present</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <XCircle className="w-4 h-4" />
                                                            <span>Absent</span>
                                                        </>
                                                    )}
                                                </span>
                                            )}
                                            {/* Show Update Progress button even after attendance is marked */}
                                            {session.status === 'Scheduled' && (
                                                <button
                                                    onClick={() => {
                                                        setSelectedSession(session);
                                                        setShowProgressModal(true);
                                                    }}
                                                    className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition-all duration-200 shadow-md hover:shadow-lg"
                                                >
                                                    <ClipboardList className="w-4 h-4" />
                                                    <span>Update Progress</span>
                                                </button>
                                            )}
                                            {/* View Profile link (always visible for completed sessions or as additional option) */}
                                            {session.status === 'Completed' && (
                                                <Link
                                                    href={route('students.show', session.student_id)}
                                                    className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all duration-200 shadow-md hover:shadow-lg"
                                                >
                                                    <BookOpen className="w-4 h-4" />
                                                    <span>View Profile</span>
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Calendar className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <p className="text-slate-700 font-medium">No sessions scheduled for today.</p>
                            <p className="text-sm text-slate-600 mt-1">Check upcoming sessions below.</p>
                        </div>
                    )}
                </div>

                {/* Upcoming Sessions (Next 7 Days) */}
                {upcomingSessions && upcomingSessions.length > 0 && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <h2 className="text-xl font-bold text-slate-900 mb-6">Upcoming Sessions (Next 7 Days)</h2>
                        <div className="space-y-3">
                            {upcomingSessions.map((session) => (
                                <div
                                    key={session.id}
                                    className="bg-white/60 backdrop-blur-xl border border-white/40 rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4 flex-1">
                                            <div className="text-center">
                                                <p className="text-xs font-medium text-slate-600">{formatDate(session.session_date)}</p>
                                                <p className="text-sm font-bold text-slate-900 mt-1">
                                                    {formatTime(session.start_time)} - {formatTime(session.end_time)}
                                                </p>
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-slate-900">{session.student?.full_name || 'Unknown Student'}</p>
                                                <p className="text-sm font-bold text-slate-900">
                                                    {session.vehicle?.vehicle_number || 'N/A'} • {session.student?.license_category || 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                        <Link
                                            href={route('students.show', session.student_id)}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            View Student
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Session Progress Modal */}
                {showProgressModal && selectedSession && (
                    <SessionProgressModal
                        session={selectedSession}
                        isOpen={showProgressModal}
                        onClose={() => {
                            setShowProgressModal(false);
                            setSelectedSession(null);
                        }}
                        onSave={() => {
                            // Reload instructor dashboard data to sync task completions
                            router.reload({
                                only: ['todaySessions', 'upcomingSessions'], // Reload session data with updated tasks
                            });
                            router.reload({ only: ['todaySessions'] });
                        }}
                    />
                )}

                {/* View Notification Modal */}
                <ViewNotificationModal
                    isOpen={showNotificationModal}
                    onClose={() => {
                        setShowNotificationModal(false);
                        setSelectedNotification(null);
                    }}
                    notification={selectedNotification}
                />
            </div>
        </AuthenticatedLayout>
    );
}

