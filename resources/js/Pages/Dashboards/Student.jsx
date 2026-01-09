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

export default function Student({ student, error }) {
    const [activeTab, setActiveTab] = useState('overview');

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

    return (
        <AuthenticatedLayout
            header={<h1 className="text-3xl font-bold text-slate-900">My Portal</h1>}
        >
            <Head title="Student Dashboard" />

            <div className="space-y-6">
                {/* Profile Header Card */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-8">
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
                                                    Rating: {entry.rating}/5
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
                )}

                {/* Quiz Tab */}
                {activeTab === 'quiz' && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Theory Quiz Practice</h3>
                            <p className="text-slate-700 mb-6">Test your knowledge with multiple choice questions.</p>
                            <Link
                                href={route('quiz.practice')}
                                className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                <BookOpen className="w-5 h-5" />
                                <span>Start Quiz</span>
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

