/**
 * Student Dashboard
 * 
 * Personal portal showing profile, payments, progress, and quiz access.
 * 
 * @package Resources\JS\Pages\Dashboards
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import ProgressStepper from '@/Components/ProgressStepper';
import { GraduationCap, DollarSign, Calendar, BookOpen, Star, User, Phone, Mail, MapPin, CheckCircle2, Clock, FileText, Award, Car, ClipboardList } from 'lucide-react';

export default function Student({ student, error, categoryTasks = [], bestQuizScore = null }) {
    const [activeTab, setActiveTab] = useState('overview');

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
            <AuthenticatedLayout header={<h1 className="text-3xl font-bold text-slate-900">Student Portal</h1>}>
                <Head title="Student Dashboard" />
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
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
        { id: 'progress', name: 'Progress', icon: Calendar },
        { id: 'quiz', name: 'Quiz', icon: BookOpen },
    ];

    // Get current step index for gated view
    const stepOrder = ['registration', 'written_exam', 'trial', 'license_issued'];
    const currentStepIndex = stepOrder.indexOf(student.current_step || 'registration');
    
    return (
        <AuthenticatedLayout
            header={<h1 className="text-2xl md:text-3xl font-bold text-slate-900">My Dashboard - Sisira Driving Training School</h1>}
        >
            <Head title="Student Dashboard - Sisira Driving Training School" />

            <div className="space-y-6">
                {/* Progress Stepper - Full Width */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-4 md:p-6">
                    <ProgressStepper 
                        currentStep={student.current_step || 'registration'}
                        isStudent={true}
                    />
                </div>

                {/* Profile Header Card */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6 md:p-8">
                    <div className="flex items-center space-x-6">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                            <GraduationCap className="w-10 h-10 text-white" />
                        </div>
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-slate-900 mb-2">{student.full_name}</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                <div className="flex items-center space-x-2 text-slate-700">
                                    <FileText className="w-4 h-4" />
                                    <span className="font-medium text-slate-900">NIC: {student.nic || 'N/A'}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-slate-700">
                                    <Phone className="w-4 h-4" />
                                    <span className="font-medium text-slate-900">{student.phone || 'N/A'}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-slate-700">
                                    <Mail className="w-4 h-4" />
                                    <span className="font-medium text-slate-900">{student.email || 'N/A'}</span>
                                </div>
                            </div>
                            <div className="mt-4">
                                <span className="inline-flex px-3 py-1 rounded-full text-sm font-semibold bg-indigo-100 text-indigo-800 border border-indigo-300">
                                    License Category: {student.license_category || 'Not Specified'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                    <div className="border-b border-slate-200">
                        <nav className="flex space-x-8 px-6" aria-label="Tabs">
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
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Financial Summary */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">Financial Summary</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <dt className="text-sm font-medium text-slate-700 mb-2">Package Price</dt>
                                    <dd className="text-3xl font-bold text-slate-900">
                                        {formatCurrency(student.package_price)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-slate-700 mb-2">Total Paid</dt>
                                    <dd className="text-3xl font-bold text-green-600">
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

                        {/* Quick Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-sm font-medium text-slate-700">Total Payments</h4>
                                    <DollarSign className="w-5 h-5 text-slate-600" />
                                </div>
                                <p className="text-2xl font-bold text-slate-900">
                                    {student.payments?.length || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-sm font-medium text-slate-700">Logbook Entries</h4>
                                    <BookOpen className="w-5 h-5 text-slate-600" />
                                </div>
                                <p className="text-2xl font-bold text-slate-900">
                                    {student.logbooks?.length || 0}
                                </p>
                            </div>
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="text-sm font-medium text-slate-700">Upcoming Sessions</h4>
                                    <Calendar className="w-5 h-5 text-slate-600" />
                                </div>
                                <p className="text-2xl font-bold text-slate-900">
                                    {student.practicalSessions?.length || 0}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Payments Tab */}
                {activeTab === 'payments' && (
                    <div className="space-y-6">
                        {/* Financial Summary Card */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">Financial Summary</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <dt className="text-sm font-medium text-slate-700 mb-2">Package Price</dt>
                                    <dd className="text-3xl font-bold text-slate-900">
                                        {formatCurrency(student.package_price)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-slate-700 mb-2">Total Paid</dt>
                                    <dd className="text-3xl font-bold text-green-600">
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
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">Payment History</h3>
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
                                        <tbody className="bg-white/40 divide-y divide-slate-200">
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

                {/* Progress Tab */}
                {activeTab === 'progress' && (
                    <div className="space-y-6">
                        {/* Exam Date Countdown */}
                        {student.exam_scheduled_date && student.current_step === 'written_exam' && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-4">📝 Written Exam Date</h3>
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-lg font-bold text-slate-900">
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
                                            <div className="grid grid-cols-3 gap-2 md:gap-4">
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{days}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Days</p>
                                                </div>
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{hours}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Hours</p>
                                                </div>
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{minutes}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Minutes</p>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                                {bestQuizScore !== null && (
                                    <div className="mt-4 p-4 bg-indigo-50 border-2 border-indigo-300 rounded-lg">
                                        <p className="text-sm font-bold text-slate-900 mb-1">Best Quiz Score:</p>
                                        <p className="text-2xl font-bold text-indigo-700">{bestQuizScore.toFixed(1)}%</p>
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {/* Trial Date Countdown */}
                        {student.trial_date && student.current_step === 'trial' && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-4">🚗 Trial Date</h3>
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-lg font-bold text-slate-900">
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
                                            <div className="grid grid-cols-3 gap-2 md:gap-4">
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{days}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Days</p>
                                                </div>
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{hours}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Hours</p>
                                                </div>
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{minutes}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Minutes</p>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}
                        
                        {/* License Status Messaging - Conditional Based on license_pickup_date */}
                        {student.current_step === 'license_issued' && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6 md:p-8 text-center">
                                <div className="mb-6">
                                    <span className="text-6xl md:text-8xl">🎊</span>
                                </div>
                                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-4">License Issued Successfully!</h2>
                                
                                {!student.license_pickup_date ? (
                                    <div className="space-y-3">
                                        <p className="text-xl md:text-2xl font-bold text-slate-900">
                                            🎉 Congratulations! You are done with all the tasks.
                                        </p>
                                        <p className="text-lg md:text-xl font-bold text-slate-900">
                                            🕒 Waiting for the license issue.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-4 md:space-y-6">
                                        <p className="text-xl md:text-2xl font-bold text-slate-900">
                                            ✅ Your license is ready! Come and pick your license.
                                        </p>
                                        
                                        {/* Pick-up Date in Green Glass Box with Countdown */}
                                        <div className="mt-4 md:mt-6 rounded-2xl bg-green-50/80 backdrop-blur-xl border-2 border-green-300 shadow-lg p-4 md:p-6 text-center max-w-3xl mx-auto">
                                            <div className="mb-4">
                                                <p className="text-sm font-bold text-slate-900 mb-2">📅 Pick-up Date</p>
                                                <p className="text-xl md:text-2xl font-bold text-green-700 mb-4">
                                                    {formatDate(student.license_pickup_date)}
                                                </p>
                                            </div>
                                            
                                            {/* Countdown Timer */}
                                            <div>
                                                <h3 className="text-base md:text-lg font-bold text-slate-900 mb-3">⏰ Countdown</h3>
                                                {(() => {
                                                    const pickupDate = new Date(student.license_pickup_date);
                                                    const now = new Date();
                                                    const diff = pickupDate - now;
                                                    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                                                    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                                                    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                                    
                                                    if (diff < 0) {
                                                        return (
                                                            <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                                                                <p className="text-xl md:text-2xl font-bold text-red-700 mb-2">⏰ Past Due</p>
                                                                <p className="text-base md:text-lg font-bold text-slate-900">Pick-up date has passed</p>
                                                            </div>
                                                        );
                                                    }
                                                    
                                                    return (
                                                        <div className="grid grid-cols-3 gap-2 md:gap-4 max-w-xl mx-auto">
                                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                                <p className="text-xl md:text-3xl font-bold text-green-700">{days}</p>
                                                                <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">Days</p>
                                                            </div>
                                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                                <p className="text-xl md:text-3xl font-bold text-green-700">{hours}</p>
                                                                <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">Hours</p>
                                                            </div>
                                                            <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                                <p className="text-xl md:text-3xl font-bold text-green-700">{minutes}</p>
                                                                <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">Minutes</p>
                                                            </div>
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">My Progress</h3>
                        {student.logbooks && student.logbooks.length > 0 ? (
                            <div className="space-y-6">
                                {student.logbooks.map((entry) => (
                                    <div
                                        key={entry.id}
                                        className="bg-white/50 border border-slate-300 rounded-xl p-6 shadow-sm"
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h4 className="text-lg font-bold text-slate-900">
                                                    {formatDate(entry.date)}
                                                </h4>
                                                <p className="text-sm text-slate-700 mt-1">
                                                    Instructor: {entry.instructor?.name || 'Unknown'}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                {renderStars(entry.rating)}
                                                <p className="text-xs text-slate-600 mt-1">
                                                    Rating: {entry.rating} / 5
                                                </p>
                                            </div>
                                        </div>
                                        {entry.skills_covered && entry.skills_covered.length > 0 && (
                                            <div className="mb-4">
                                                <h5 className="text-sm font-bold text-slate-900 mb-2">Skills Covered:</h5>
                                                <div className="flex flex-wrap gap-2">
                                                    {entry.skills_covered.map((skill, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 border border-indigo-300"
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {entry.instructor_comments && (
                                            <div>
                                                <h5 className="text-sm font-bold text-slate-900 mb-2">Comments:</h5>
                                                <p className="text-sm text-slate-700 leading-relaxed">
                                                    {entry.instructor_comments}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                <p className="text-slate-700 font-medium">No progress entries yet.</p>
                                <p className="text-sm text-slate-600 mt-1">Your instructor will add entries after lessons.</p>
                            </div>
                        )}
                    </div>
                    </div>
                )}

                {/* Quiz Tab */}
                {activeTab === 'quiz' && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6">
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Theory Quiz Practice</h3>
                            <p className="text-slate-700 font-medium mb-6">Test your knowledge with multiple choice questions.</p>
                            <Link
                                href={getRoute('quiz.available')}
                                className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all duration-200 shadow-lg hover:shadow-xl"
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

