/**
 * Payments Index Page
 * 
 * Displays a list of all payments with filters.
 * 
 * @package Resources\JS\Pages\Payments
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Download, FileText, DollarSign, Plus } from 'lucide-react';
import NewPaymentModal from './NewPaymentModal';

export default function Index({ payments, filters, students }) {
    const [isNewPaymentModalOpen, setIsNewPaymentModalOpen] = useState(false);
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');

    /**
     * Handle filter form submission
     */
    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('payments.index'), {
            date_from: dateFrom || null,
            date_to: dateTo || null,
        }, {
            preserveState: true,
            replace: true,
        });
    };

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
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Payments" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Payments</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Payments</p>
                </div>
                </div>

            <div className="space-y-4 md:space-y-6">
                {/* Filter Section */}
                <div className="mb-4 md:mb-6 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <form onSubmit={handleFilter} className="p-4 md:p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-slate-900">Filter Payments</h3>
                            <div className="flex space-x-2">
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setIsNewPaymentModalOpen(true);
                                    }}
                                    className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                                >
                                    <Plus className="w-4 h-4 md:w-5 md:h-5" />
                                    <span className="hidden sm:inline">New Payment</span>
                                </button>
                                <a
                                    href={route('reports.monthly-revenue')}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        window.location.href = route('reports.monthly-revenue');
                                    }}
                                    className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                                >
                                    <Download className="w-4 h-4" />
                                    <span className="hidden sm:inline">Download Monthly Report</span>
                                    <span className="sm:hidden">Download</span>
                                </a>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-4">
                            <div>
                                <label htmlFor="date_from" className="block text-sm font-medium text-slate-900 mb-2">
                                    From Date
                                </label>
                                <input
                                    type="date"
                                    id="date_from"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label htmlFor="date_to" className="block text-sm font-medium text-slate-900 mb-2">
                                    To Date
                                </label>
                                <input
                                    type="date"
                                    id="date_to"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                            </div>
                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    className="w-full px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-medium transition-all"
                                >
                                    Filter
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Payments Table */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase font-bold">Date</th>
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase font-bold">Student</th>
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase font-bold">Amount</th>
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase font-bold">Remarks</th>
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-right text-xs font-medium text-slate-900 uppercase font-bold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {payments.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-3 py-8 md:px-6 md:py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <DollarSign className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-700 font-medium text-lg mb-1">No payments found</p>
                                                <p className="text-slate-600 text-sm">No payment records available.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    payments.data.map((payment) => (
                                        <tr key={payment.id} className={`transition-colors ${payment.deleted_at ? 'bg-red-50/50 hover:bg-red-50' : 'hover:bg-white/60'}`}>
                                            <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-900">
                                                {formatDate(payment.payment_date)}
                                                {payment.deleted_at && (
                                                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                                                        Reversed
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap">
                                                <Link
                                                    href={route('students.show', payment.student_id)}
                                                    className={`text-sm font-medium ${payment.deleted_at ? 'text-slate-500 hover:text-slate-700' : 'text-blue-600 hover:text-blue-700'}`}
                                                >
                                                    {payment.student?.full_name || 'N/A'}
                                                </Link>
                                            </td>
                                            <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${payment.deleted_at ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                                                {formatCurrency(payment.amount)}
                                            </td>
                                            <td className="px-3 py-2 md:px-6 md:py-4 text-xs md:text-sm text-slate-700">
                                                {payment.remarks || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => window.open(route('payments.receipt', payment.id), '_blank')}
                                                    className="text-indigo-600 hover:text-indigo-900 mr-4 font-bold"
                                                >
                                                    Print
                                                </button>
                                                {!payment.deleted_at ? (
                                                    <button
                                                        onClick={() => {
                                                            if (confirm('Are you sure you want to reverse this payment? This will deduct the amount from the student\'s balance.')) {
                                                                router.delete(route('payments.destroy', payment.id));
                                                            }
                                                        }}
                                                        className="text-red-600 hover:text-red-700 font-bold"
                                                    >
                                                        Delete
                                                    </button>
                                                ) : (
                                                    <span className="text-slate-400 font-medium">Reversed</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {payments.links && payments.links.length > 3 && (
                        <div className="px-3 py-3 md:px-6 md:py-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-700">
                                    Showing {payments.from} to {payments.to} of {payments.total} results
                                </div>
                                <div className="flex space-x-2">
                                    {payments.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 text-sm rounded-lg ${link.active
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-white/60 text-slate-700 hover:bg-white/80 border border-white/40'
                                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <NewPaymentModal 
                isOpen={isNewPaymentModalOpen} 
                onClose={() => setIsNewPaymentModalOpen(false)} 
                students={students} 
            />
        </AuthenticatedLayout>
    );
}

