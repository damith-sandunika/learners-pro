/**
 * Student Dashboard Page - Overview
 * 
 * Welcome landing page for students with upcoming events and notifications.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Clock, Award, DollarSign, CheckCircle2, AlertCircle, BookOpen, Calendar, Car, Bell, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import ViewNotificationModal from '@/Components/ViewNotificationModal';

export default function Dashboard({ student, upcomingExam, upcomingTrial, recentActivity = [], availableQuizzes = [], latestNotifications = [] }) {
    // Countdown timer state
    const [examCountdown, setExamCountdown] = useState(null);
    const [trialCountdown, setTrialCountdown] = useState(null);
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isAdmin = user?.is_super_admin || user?.is_branch_manager || false;

    /**
     * Format currency in LKR
     */
    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return 'LKR 0';
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    /**
     * Calculate countdown
     */
    const calculateCountdown = (targetDate) => {
        if (!targetDate) return null;
        const now = new Date();
        const target = new Date(targetDate);
        const diff = target - now;
        
        if (diff <= 0) return { days: 0, hours: 0, minutes: 0, past: true };
        
        return {
            days: Math.floor(diff / (1000 * 60 * 60 * 24)),
            hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
            past: false,
        };
    };

    // Update countdowns every minute
    useEffect(() => {
        const updateCountdowns = () => {
            if (upcomingExam?.exam_scheduled_date) {
                setExamCountdown(calculateCountdown(upcomingExam.exam_scheduled_date));
            }
            if (upcomingTrial?.trial_date) {
                setTrialCountdown(calculateCountdown(upcomingTrial.trial_date));
            }
        };

        updateCountdowns();
        const interval = setInterval(updateCountdowns, 60000); // Update every minute

        return () => clearInterval(interval);
    }, [upcomingExam?.exam_scheduled_date, upcomingTrial?.trial_date]);

    if (!student) {
        return (
            <AuthenticatedLayout>
                <Head title="Dashboard - Sisira Driving Training School" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Dashboard</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Dashboard</p>
                </div>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                    <p className="text-slate-900 font-medium">Student profile not found.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const balance = student.balance || 0;
    const hasOutstandingBalance = balance > 0;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                        <Car className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-slate-900">
                            Welcome, {student.full_name}
                        </h2>
                        <p className="text-sm text-slate-700">Sisira Driving Training School</p>
                    </div>
                </div>
            }
        >
            <Head title="Dashboard - Sisira Driving Training School" />

            <div className="space-y-6">
                {/* Notification Center Widget - TOP PRIORITY */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
                                <Bell className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <h2 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Notification Center</h2>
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
                                            : 'bg-white border-slate-300 hover:bg-white/60'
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

                {/* Upcoming Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Next Exam Card */}
                    {upcomingExam?.exam_scheduled_date && (
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-sm">
                                    <BookOpen className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Next Written Exam</h3>
                                    <p className="text-sm text-slate-700">{formatDate(upcomingExam.exam_scheduled_date)}</p>
                                </div>
                            </div>
                            
                            {examCountdown && (
                                <div className="mt-4">
                                    {examCountdown.past ? (
                                        <div className="p-3 bg-red-50 border-2 border-red-300 rounded-lg">
                                            <p className="text-sm font-bold text-red-700">⏰ Exam Date Has Passed</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-3 gap-3">
                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-blue-300 rounded-xl p-3 text-center">
                                                <p className="text-base sm:text-xl lg:text-2xl font-bold text-blue-700">{examCountdown.days}</p>
                                                <p className="text-xs font-bold text-slate-900 mt-1">Days</p>
                                            </div>
                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-blue-300 rounded-xl p-3 text-center">
                                                <p className="text-base sm:text-xl lg:text-2xl font-bold text-blue-700">{examCountdown.hours}</p>
                                                <p className="text-xs font-bold text-slate-900 mt-1">Hours</p>
                                            </div>
                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-blue-300 rounded-xl p-3 text-center">
                                                <p className="text-base sm:text-xl lg:text-2xl font-bold text-blue-700">{examCountdown.minutes}</p>
                                                <p className="text-xs font-bold text-slate-900 mt-1">Minutes</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Next Trial Card */}
                    {upcomingTrial?.trial_date && (
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-sm">
                                    <Car className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Next Trial</h3>
                                    <p className="text-sm text-slate-700">{formatDate(upcomingTrial.trial_date)}</p>
                                </div>
                            </div>
                            
                            {trialCountdown && (
                                <div className="mt-4">
                                    {trialCountdown.past ? (
                                        <div className="p-3 bg-red-50 border-2 border-red-300 rounded-lg">
                                            <p className="text-sm font-bold text-red-700">⏰ Trial Date Has Passed</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-3 gap-3">
                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 text-center">
                                                <p className="text-base sm:text-xl lg:text-2xl font-bold text-green-700">{trialCountdown.days}</p>
                                                <p className="text-xs font-bold text-slate-900 mt-1">Days</p>
                                            </div>
                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 text-center">
                                                <p className="text-base sm:text-xl lg:text-2xl font-bold text-green-700">{trialCountdown.hours}</p>
                                                <p className="text-xs font-bold text-slate-900 mt-1">Hours</p>
                                            </div>
                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 text-center">
                                                <p className="text-base sm:text-xl lg:text-2xl font-bold text-green-700">{trialCountdown.minutes}</p>
                                                <p className="text-xs font-bold text-slate-900 mt-1">Minutes</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Financial Summary */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-sm font-medium text-slate-700">Outstanding Balance</h4>
                            <DollarSign className={`w-5 h-5 ${hasOutstandingBalance ? 'text-red-600' : 'text-green-600'}`} />
                        </div>
                        <p className={`text-2xl font-bold ${hasOutstandingBalance ? 'text-red-600' : 'text-green-600'}`}>
                            {formatCurrency(balance)}
                        </p>
                        {hasOutstandingBalance && (
                            <Link
                                href={route('student.payments')}
                                className="mt-4 inline-block text-sm font-bold text-red-700 hover:text-red-800"
                            >
                                View Payments →
                            </Link>
                        )}
                    </div>

                    {/* Available Quizzes */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-sm font-medium text-slate-700">Available Quizzes</h4>
                            <BookOpen className="w-5 h-5 text-slate-600" />
                        </div>
                        <p className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">
                            {availableQuizzes?.length || 0}
                        </p>
                        <Link
                            href={route('student.quizzes')}
                            className="mt-4 inline-block text-sm font-bold text-slate-900 hover:text-slate-700"
                        >
                            Take Quiz →
                        </Link>
                    </div>

                    {/* Progress Status */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="text-sm font-medium text-slate-700">Current Step</h4>
                            <CheckCircle2 className="w-5 h-5 text-slate-600" />
                        </div>
                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 capitalize">
                            {student.current_step || 'Registration'}
                        </p>
                        <Link
                            href={route('student.progress')}
                            className="mt-4 inline-block text-sm font-bold text-slate-900 hover:text-slate-700"
                        >
                            View Progress →
                        </Link>
                    </div>
                </div>

                {/* Notifications Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-3 mb-6">
                        <Bell className="w-6 h-6 text-slate-900" />
                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Recent Activity</h3>
                    </div>
                    
                    {recentActivity && recentActivity.length > 0 ? (
                        <div className="space-y-4">
                            {recentActivity.map((activity, index) => (
                                <div
                                    key={index}
                                    className="flex items-start space-x-4 p-4 bg-white/50 rounded-lg border border-white/40"
                                >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                        activity.type === 'payment' ? 'bg-green-100' :
                                        activity.type === 'task' ? 'bg-blue-100' :
                                        activity.type === 'quiz' ? 'bg-purple-100' :
                                        'bg-slate-100'
                                    }`}>
                                        {activity.type === 'payment' && <DollarSign className="w-5 h-5 text-green-700" />}
                                        {activity.type === 'task' && <CheckCircle2 className="w-5 h-5 text-blue-700" />}
                                        {activity.type === 'quiz' && <Award className="w-5 h-5 text-purple-700" />}
                                        {!activity.type && <AlertCircle className="w-5 h-5 text-slate-700" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-slate-900">{activity.message || 'Activity update'}</p>
                                        {activity.date && (
                                            <p className="text-xs text-slate-600 mt-1">{formatDate(activity.date)}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <Bell className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                            <p className="text-slate-900 font-semibold">No recent activity</p>
                        </div>
                    )}
                </div>
            </div>

            {/* View Notification Modal */}
            <ViewNotificationModal
                isOpen={showNotificationModal}
                onClose={() => {
                    setShowNotificationModal(false);
                    setSelectedNotification(null);
                }}
                notification={selectedNotification}
            />
        </AuthenticatedLayout>
    );
}

