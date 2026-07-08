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

/**
 * Get profile picture URL or default icon
 */
const getProfilePictureUrl = (profilePicture) => {
    if (profilePicture) {
        return `/storage/${profilePicture}`;
    }
    return null;
};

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
        <AuthenticatedLayout>
            <Head title="Instructor Dashboard" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                        <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                        <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                        <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                        <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                    </div>
                    <div className="relative z-10 flex-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Today's Practical Sessions</h2>
                        <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Sisira Driving Training School</p>
                    </div>
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                            href={route('sessions.index')}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:from-blue-700 hover:to-indigo-700 focus:outline-none flex items-center space-x-2"
                        >
                            <Calendar className="w-4 h-4" />
                            <span>View Calendar</span>
                        </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={route('sessions.index')}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:from-blue-700 hover:to-indigo-700 focus:outline-none flex items-center space-x-2"
                        >
                            <Calendar className="w-4 h-4" />
                            <span>View Calendar</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Today's Sessions */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
                                <Calendar className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Today's Sessions</h2>
                                <p className="text-sm text-slate-700">{formatDate(new Date())}</p>
                            </div>
                        </div>
                    </div>

                    {todaySessions && todaySessions.length > 0 ? (
                        <div className="space-y-4">
                            {todaySessions.map((session) => (
                                    <div
                                        key={session.id}
                                        className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 shadow-sm hover:shadow-xl transition-shadow"
                                    >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-3 mb-3">
                                                {(() => {
                                                    const profilePicUrl = getProfilePictureUrl(session.student?.profile_picture);
                                                    return profilePicUrl ? (
                                                        <img
                                                            src={profilePicUrl}
                                                            alt={session.student?.full_name || 'Student'}
                                                            className="w-12 h-12 rounded-lg object-cover border-2 border-slate-300 shadow-sm"
                                                            onError={(e) => {
                                                                e.target.style.display = 'none';
                                                                e.target.nextSibling.style.display = 'flex';
                                                            }}
                                                        />
                                                    ) : null;
                                                })()}
                                                <div
                                                    className={`${session.student?.profile_picture ? 'hidden' : 'flex'} w-12 h-12 rounded-lg bg-indigo-100 items-center justify-center`}
                                                >
                                                    <User className="w-6 h-6 text-indigo-600" />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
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
                                                    <span className="font-bold text-slate-900">
                                                        {session.session_type === 'Theory' ? 'Theory Session' : (session.vehicle?.vehicle_number || 'N/A')}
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
                                                        className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-sm"
                                                    >
                                                        <CheckCircle className="w-4 h-4" />
                                                        <span>Mark Present</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleMarkAttendance(session.id, false)}
                                                        className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-sm"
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
                                                    className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition-all duration-200 shadow-md hover:shadow-sm"
                                                >
                                                    <ClipboardList className="w-4 h-4" />
                                                    <span>Update Progress</span>
                                                </button>
                                            )}
                                            {/* View Profile link (always visible for completed sessions or as additional option) */}
                                            {session.status === 'Completed' && (
                                                <Link
                                                    href={route('students.show', session.student_id)}
                                                    className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all duration-200 shadow-md hover:shadow-sm"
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

                {/* Upcoming Sessions */}
                {upcomingSessions && upcomingSessions.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6">Upcoming Sessions</h2>
                        <div className="space-y-3">
                            {upcomingSessions.map((session) => (
                                <div
                                    key={session.id}
                                    className="bg-white border border-slate-200 rounded-lg p-4 shadow-md hover:shadow-sm transition-shadow"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4 flex-1">
                                            <div className="text-center min-w-[120px]">
                                                <p className="text-xs font-medium text-slate-700">{formatDate(session.session_date)}</p>
                                                <p className="text-sm font-bold text-slate-900 mt-1">
                                                    {formatTime(session.start_time)} - {formatTime(session.end_time)}
                                                </p>
                                            </div>
                                            {(() => {
                                                const profilePicUrl = getProfilePictureUrl(session.student?.profile_picture);
                                                return profilePicUrl ? (
                                                    <img
                                                        src={profilePicUrl}
                                                        alt={session.student?.full_name || 'Student'}
                                                        className="w-10 h-10 rounded-lg object-cover border-2 border-slate-300 shadow-sm"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.nextSibling.style.display = 'flex';
                                                        }}
                                                    />
                                                ) : null;
                                            })()}
                                            <div
                                                className={`${session.student?.profile_picture ? 'hidden' : 'flex'} w-10 h-10 rounded-lg bg-indigo-100 items-center justify-center`}
                                            >
                                                <User className="w-5 h-5 text-indigo-600" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-slate-900">{session.student?.full_name || 'Unknown Student'}</p>
                                                <p className="text-sm font-bold text-slate-900">
                                                    {session.session_type === 'Theory' ? 'Theory' : (session.vehicle?.vehicle_number || 'N/A')} • {session.student?.license_category || 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                        <Link
                                            href={route('students.show', session.student_id)}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition-all duration-200 shadow-md hover:shadow-sm"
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

