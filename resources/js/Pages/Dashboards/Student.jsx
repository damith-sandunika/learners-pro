/**
 * Student Dashboard
 * 
 * Personal portal showing profile, payments, progress, and quiz access.
 * 
 * @package Resources\JS\Pages\Dashboards
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { GraduationCap, DollarSign, Calendar, BookOpen, Star, User, Phone, Mail, MapPin, CheckCircle2, Clock, FileText, Award, Car, ClipboardList, Upload, X, Archive, Trash2, Eye } from 'lucide-react';

/**
 * Get profile picture URL or default icon
 */
const getProfilePictureUrl = (profilePicture) => {
    if (profilePicture) {
        return `/storage/${profilePicture}`;
    }
    return null;
};

export default function Student({ student, error, categoryTasks = [], examTasks = [], bestQuizScore = null, availableQuizzes = [] }) {
    const [activeTab, setActiveTab] = useState('overview');

    const { data: bookingData, setData: setBookingData, post: postBooking, processing: bookingProcessing, errors: bookingErrors, reset: resetBooking, recentlySuccessful: bookingSuccessful } = useForm({
        booking_date: '',
        booking_time: '',
    });

    const submitBooking = (e) => {
        e.preventDefault();
        postBooking(route('online-bookings.store'), {
            preserveScroll: true,
            onSuccess: () => resetBooking(),
        });
    };

    // Safe route helper with fallback
    const getRoute = (routeName) => {
        try {
            if (typeof route === 'function') {
                return route(routeName);
            }
        } catch (e) {
            console.warn(`Route ${routeName} not found:`, e);
        }
        // Fallback to simple path conversion
        const path = routeName.split('.').join('/');
        return `/${path}`;
    };

    if (error || !student) {
        return (
            <AuthenticatedLayout >
                <Head title="Student Dashboard" />
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="text-center py-12">
                        <User className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <p className="text-slate-700 font-medium">{error || 'Student profile not found.'}</p>
                        <p className="text-sm text-slate-600 mt-1">Please contact your administrator.</p>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    /**
     * Format currency in LKR
     */
    const formatCurrency = (amount) => {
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
     * Render star rating
     */
    const renderStars = (rating) => {
        return (
            <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((starNum) => (
                    <Star
                        key={starNum}
                        className={`w-5 h-5 ${
                            starNum <= rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'fill-slate-200 text-slate-300'
                        }`}
                    />
                ))}
            </div>
        );
    };

    const tabs = [
        { id: 'overview', name: 'Overview', icon: GraduationCap },
        { id: 'payments', name: 'Payments', icon: DollarSign },
        { id: 'quiz', name: 'Quiz', icon: BookOpen },
        { id: 'booking', name: 'Online Booking', icon: Calendar },
    ];
    
    return (
        <AuthenticatedLayout>
            <Head title="Student Dashboard" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                        <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                        <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                        <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                        <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                    </div>
                    <div className="relative z-10 flex-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">My Dashboard</h2>
                        <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Sisira Driving Training School</p>
                    </div>
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                            href={route('student.payments')}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:from-blue-700 hover:to-indigo-700 focus:outline-none flex items-center space-x-2"
                        >
                            <DollarSign className="w-4 h-4" />
                            <span>My Payments</span>
                        </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={route('student.payments')}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:from-blue-700 hover:to-indigo-700 focus:outline-none flex items-center space-x-2"
                        >
                            <DollarSign className="w-4 h-4" />
                            <span>My Payments</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Welcome Hero Section */}
                <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 backdrop-blur-xl border border-indigo-300 shadow-sm p-8 md:p-12 text-white">
                    <div className="flex items-center space-x-6">
                        {(() => {
                            const profilePicUrl = getProfilePictureUrl(student.profile_picture);
                            return profilePicUrl ? (
                                <img
                                    src={profilePicUrl}
                                    alt={student.full_name}
                                    className="w-20 h-20 md:w-24 md:h-24 rounded-2xl object-cover border-4 border-white/30 shadow-xl"
                                    onError={(e) => {
                                        e.target.style.display = 'none';
                                        e.target.nextSibling.style.display = 'flex';
                                    }}
                                />
                            ) : null;
                        })()}
                        <div
                            className={`${student.profile_picture ? 'hidden' : 'flex'} w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-white/20 backdrop-blur-sm items-center justify-center shadow-sm`}
                        >
                            <User className="w-10 h-10 md:w-12 md:h-12 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-2 truncate">Welcome {student.full_name}!</h2>
                            <p className="text-sm sm:text-base md:text-lg text-white/90">Track your learning journey and stay updated on your progress.</p>
                            <div className="mt-4">
                                <Link
                                    href={getRoute('student.progress')}
                                    className="inline-flex items-center space-x-2 px-6 py-3 bg-white text-indigo-600 rounded-lg font-bold transition-all duration-200 shadow-sm hover:shadow-xl hover:bg-white/95"
                                >
                                    <Calendar className="w-5 h-5" />
                                    <span>View My Progress</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Upcoming Events */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Next Written Exam */}
                    {student.exam_scheduled_date && (
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4 flex items-center space-x-2">
                                <BookOpen className="w-6 h-6 text-indigo-600" />
                                <span>Next Written Exam</span>
                            </h3>
                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                {formatDate(student.exam_scheduled_date)}
                            </p>
                            {(() => {
                                const examDate = new Date(student.exam_scheduled_date);
                                const now = new Date();
                                const diff = examDate - now;
                                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                
                                if (diff < 0) {
                                    return (
                                        <div className="px-4 py-2 bg-red-50 border-2 border-red-300 rounded-lg">
                                            <p className="text-base font-bold text-red-700">⏰ Past Due</p>
                                        </div>
                                    );
                                }
                                
                                return (
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="bg-indigo-50 border-2 border-indigo-300 rounded-xl p-3 text-center">
                                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-indigo-700">{days}</p>
                                            <p className="text-xs font-bold text-slate-900 mt-1">Days</p>
                                        </div>
                                        <div className="bg-indigo-50 border-2 border-indigo-300 rounded-xl p-3 text-center">
                                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-indigo-700">{hours}</p>
                                            <p className="text-xs font-bold text-slate-900 mt-1">Hours</p>
                                        </div>
                                        <div className="bg-indigo-50 border-2 border-indigo-300 rounded-xl p-3 text-center">
                                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-indigo-700">{minutes}</p>
                                            <p className="text-xs font-bold text-slate-900 mt-1">Minutes</p>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                    
                    {/* Next Trial */}
                    {student.trial_date && (
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4 flex items-center space-x-2">
                                <Car className="w-6 h-6 text-green-600" />
                                <span>Next Trial</span>
                            </h3>
                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                {formatDate(student.trial_date)}
                            </p>
                            {(() => {
                                const trialDate = new Date(student.trial_date);
                                const now = new Date();
                                const diff = trialDate - now;
                                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                
                                if (diff < 0) {
                                    return (
                                        <div className="px-4 py-2 bg-red-50 border-2 border-red-300 rounded-lg">
                                            <p className="text-base font-bold text-red-700">⏰ Past Due</p>
                                        </div>
                                    );
                                }
                                
                                return (
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="bg-green-50 border-2 border-green-300 rounded-xl p-3 text-center">
                                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-green-700">{days}</p>
                                            <p className="text-xs font-bold text-slate-900 mt-1">Days</p>
                                        </div>
                                        <div className="bg-green-50 border-2 border-green-300 rounded-xl p-3 text-center">
                                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-green-700">{hours}</p>
                                            <p className="text-xs font-bold text-slate-900 mt-1">Hours</p>
                                        </div>
                                        <div className="bg-green-50 border-2 border-green-300 rounded-xl p-3 text-center">
                                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-green-700">{minutes}</p>
                                            <p className="text-xs font-bold text-slate-900 mt-1">Minutes</p>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    )}
                </div>

                {/* Tabs */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="border-b border-slate-200 overflow-x-auto no-scrollbar">
                        <nav className="flex space-x-6 px-4 sm:space-x-8 sm:px-6 whitespace-nowrap min-w-max" aria-label="Tabs">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`
                                            flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-all
                                            ${isActive
                                                ? 'border-indigo-500 text-slate-900'
                                                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                                            }
                                        `}
                                    >
                                        <Icon className="w-5 h-5" />
                                        <span>{tab.name}</span>
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                {/* Tab Content */}
                {/* Online Booking Tab */}
                {activeTab === 'booking' && (
                    <div className="space-y-6">
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                                <Calendar className="w-6 h-6 text-indigo-600" />
                                <span>Request a New Session</span>
                            </h3>

                            {bookingSuccessful && (
                                <div className="mb-6 px-4 py-3 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                    <p className="text-sm font-medium text-green-800">Your session has been requested successfully! Your branch will be notified.</p>
                                </div>
                            )}

                            <form onSubmit={submitBooking} className="max-w-md space-y-4">
                                <div>
                                    <label htmlFor="booking_date" className="block text-sm font-bold text-slate-900 mb-2">
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        id="booking_date"
                                        value={bookingData.booking_date}
                                        onChange={(e) => setBookingData('booking_date', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm"
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                    {bookingErrors.booking_date && <p className="mt-1 text-sm text-red-600">{bookingErrors.booking_date}</p>}
                                </div>
                                <div>
                                    <label htmlFor="booking_time" className="block text-sm font-bold text-slate-900 mb-2">
                                        Time
                                    </label>
                                    <input
                                        type="time"
                                        id="booking_time"
                                        value={bookingData.booking_time}
                                        onChange={(e) => setBookingData('booking_time', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm"
                                        required
                                    />
                                    {bookingErrors.booking_time && <p className="mt-1 text-sm text-red-600">{bookingErrors.booking_time}</p>}
                                </div>
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={bookingProcessing}
                                        className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {bookingProcessing ? 'Requesting...' : 'Request Session'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-base font-bold text-slate-900">Total Fee Paid</h4>
                                    <DollarSign className="w-6 h-6 text-green-600" />
                                </div>
                                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-green-600">
                                    {formatCurrency(student.paid_amount)}
                                </p>
                                <p className="text-sm font-semibold text-slate-700 mt-1">
                                    of {formatCurrency(student.package_price)}
                                </p>
                            </div>
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-base font-bold text-slate-900">Outstanding Balance</h4>
                                    <DollarSign className={`w-6 h-6 ${student.balance > 0 ? 'text-red-600' : 'text-green-600'}`} />
                                </div>
                                <p className={`text-3xl font-bold ${
                                    student.balance > 0 ? 'text-red-600' : 'text-green-600'
                                }`}>
                                    {formatCurrency(student.balance)}
                                </p>
                                <p className="text-sm font-semibold text-slate-700 mt-1">
                                    {student.balance > 0 ? 'Remaining' : 'Fully Paid'}
                                </p>
                            </div>
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-base font-bold text-slate-900">Completed Tasks</h4>
                                    <CheckCircle2 className="w-6 h-6 text-indigo-600" />
                                </div>
                                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900">
                                    {categoryTasks && categoryTasks.length > 0 ? (
                                        <>
                                            {categoryTasks.filter(ct => {
                                                const studentTask = student.tasks?.find(st => st.task_name === ct.task_name);
                                                return studentTask?.is_completed === true;
                                            }).length} / {categoryTasks.length}
                                        </>
                                    ) : (
                                        student.tasks?.filter(t => t.is_completed).length || 0
                                    )}
                                </p>
                                <p className="text-sm font-semibold text-slate-700 mt-1">
                                    Tasks completed
                                </p>
                            </div>
                        </div>

                        {/* Theory Lessons Progress */}
                        {examTasks && examTasks.length > 0 && (
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                                <h4 className="text-base font-bold text-slate-900 mb-4 flex items-center space-x-2">
                                    <BookOpen className="w-5 h-5 text-indigo-600" />
                                    <span>Theory Lessons</span>
                                </h4>
                                <div className="space-y-2">
                                    {examTasks.map((task) => {
                                        const completedBy = task.completed_by;
                                        return (
                                            <div
                                                key={task.id}
                                                className={`flex items-center justify-between py-2 px-3 rounded-lg border ${
                                                    task.is_completed ? 'bg-green-50/80 border-green-200' : 'bg-white/60 border-slate-200'
                                                }`}
                                            >
                                                <span className="text-sm font-bold text-slate-900">{task.task_name}</span>
                                                {task.is_completed ? (
                                                    <span className="text-xs font-semibold text-slate-900">
                                                        Done ✅ (Completed by: {completedBy?.role === 'instructor'
                                                            ? `Instructor ${completedBy.name || 'Instructor'}`
                                                            : (completedBy?.name || 'User')}
                                                        {task.completed_at && ` on ${formatDate(task.completed_at)}`})
                                                    </span>
                                                ) : (
                                                    <span className="text-xs font-medium text-slate-600">Pending</span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                <Link
                                    href={getRoute('student.progress')}
                                    className="inline-flex items-center space-x-1 mt-4 text-sm font-bold text-indigo-600 hover:text-indigo-700"
                                >
                                    <ClipboardList className="w-4 h-4" />
                                    <span>View full progress</span>
                                </Link>
                            </div>
                        )}
                    </div>
                )}

                {/* Payments Tab */}
                {activeTab === 'payments' && (
                    <div className="space-y-6">
                        {/* Financial Summary Card */}
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6">Financial Summary</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <dt className="text-sm font-medium text-slate-700 mb-2">Package Price</dt>
                                    <dd className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900">
                                        {formatCurrency(student.package_price)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-slate-700 mb-2">Total Paid</dt>
                                    <dd className="text-lg sm:text-2xl lg:text-3xl font-bold text-green-600">
                                        {formatCurrency(student.paid_amount)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-slate-700 mb-2">Remaining Balance</dt>
                                    <dd className={`text-3xl font-bold ${
                                        student.balance > 0 ? 'text-red-600' : 'text-green-600'
                                    }`}>
                                        {formatCurrency(student.balance)}
                                    </dd>
                                </div>
                            </div>
                        </div>

                        {/* Payment History */}
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6">Payment History</h3>
                            {student.payments && student.payments.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200">
                                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Receipt #</th>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Amount</th>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Remarks</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-200">
                                            {student.payments.map((payment) => (
                                                <tr key={payment.id} className="hover:bg-white/60 transition-colors">
                                                    <td className="px-6 py-4 text-sm text-slate-900 font-medium">
                                                        #{payment.id}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-slate-700">
                                                        {formatDate(payment.payment_date)}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-slate-900 font-semibold">
                                                        {formatCurrency(payment.amount)}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-slate-700">
                                                        {payment.remarks || '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <DollarSign className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                    <p className="text-slate-700 font-medium">No payments recorded yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Quiz Tab */}
                {activeTab === 'quiz' && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-2">Theory Quiz Practice</h3>
                            <p className="text-slate-900 font-semibold mb-6">Test your knowledge with multiple choice questions.</p>
                            <Link
                                href={getRoute('quiz.available')}
                                className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                            >
                                <BookOpen className="w-5 h-5" />
                                <span>Take Quiz</span>
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

/**
 * Document Upload Form Component
 */
function DocumentUploadForm({ studentId, documentType }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        document: null,
        document_type: documentType,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!data.document) return;
        
        post(route('documents.store', studentId), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                reset();
                router.reload({ only: ['student'] });
            },
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-400 rounded-lg bg-slate-50 hover:border-indigo-500 transition-colors cursor-pointer">
                <Upload className="w-6 h-6 text-slate-600 mb-2" />
                <span className="text-xs font-bold text-slate-900">Click to upload</span>
                <input
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={(e) => setData('document', e.target.files[0])}
                    className="hidden"
                    required
                />
            </label>
            {data.document && (
                <div className="flex items-center justify-between p-2 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <span className="text-xs font-semibold text-slate-900 truncate">{data.document.name}</span>
                    <button
                        type="button"
                        onClick={() => setData('document', null)}
                        className="text-red-600 hover:text-red-700"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}
            {errors.document && (
                <p className="text-xs text-red-600 font-bold">{errors.document}</p>
            )}
            <button
                type="submit"
                disabled={processing || !data.document}
                className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {processing ? 'Uploading...' : 'Upload'}
            </button>
        </form>
    );
}

