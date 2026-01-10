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
import { Download, FileText, DollarSign } from 'lucide-react';

export default function Index({ payments, filters }) {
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
            header={
                <h2 className="text-xl font-semibold leading-tight text-slate-900">
                    Payments
                </h2>
            }
        >
            <Head title="Payments" />

            <div className="space-y-4 md:space-y-6">
                    {/* Filter Section */}
                    <div className="mb-4 md:mb-6 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                        <form onSubmit={handleFilter} className="p-4 md:p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-slate-900">Filter Payments</h3>
                                <a
                                    href={route('reports.monthly-revenue')}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        window.location.href = route('reports.monthly-revenue');
                                    }}
                                    className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                                >
                                    <Download className="w-4 h-4" />
                                    <span className="hidden sm:inline">Download Monthly Report</span>
                                    <span className="sm:hidden">Download</span>
                                </a>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label htmlFor="date_from" className="block text-sm font-medium text-slate-900 mb-2">
                                        From Date
                                    </label>
                                    <input
                                        type="date"
                                        id="date_from"
                                        value={dateFrom}
                                        onChange={(e) => setDateFrom(e.target.value)}
                                        className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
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
                                        className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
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
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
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
                                <tbody className="bg-white/40 divide-y divide-slate-200">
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
                                            <tr key={payment.id} className="hover:bg-white/60 transition-colors">
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-900">
                                                    {formatDate(payment.payment_date)}
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap">
                                                    <Link
                                                        href={route('students.show', payment.student_id)}
                                                        className="text-sm font-medium text-blue-600 hover:text-blue-700"
                                                    >
                                                        {payment.student?.full_name || 'N/A'}
                                                    </Link>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                                                    {formatCurrency(payment.amount)}
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 text-xs md:text-sm text-slate-700">
                                                    {payment.remarks || '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <button
                                                        onClick={() => {
                                                            if (confirm('Are you sure you want to delete this payment?')) {
                                                                router.delete(route('payments.destroy', payment.id));
                                                            }
                                                        }}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        Delete
                                                    </button>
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
                                                className={`px-3 py-2 text-sm rounded-lg ${
                                                    link.active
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
        </AuthenticatedLayout>
    );
}

