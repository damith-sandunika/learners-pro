/**
 * Student Payments Page
 * 
 * Displays financial summary and payment history.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { DollarSign, FileText, AlertCircle } from 'lucide-react';

export default function Payments({ student, payments = [] }) {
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

    if (!student) {
        return (
            <AuthenticatedLayout>
                <Head title="Payments - Sisira Driving Training School" />
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-12 text-center">
                    <p className="text-slate-900 font-medium">Student profile not found.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const totalFee = student.package_price || 0;
    const totalPaid = student.paid_amount || 0;
    const balance = student.balance || 0;
    const hasOutstandingBalance = balance > 0;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-slate-900">
                    Payment History
                </h2>
            }
        >
            <Head title="Payments - Sisira Driving Training School" />

            <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Total Fee */}
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-slate-700">Total Fee</h3>
                            <FileText className="w-5 h-5 text-slate-600" />
                        </div>
                        <p className="text-3xl font-bold text-slate-900">
                            {formatCurrency(totalFee)}
                        </p>
                    </div>

                    {/* Total Paid */}
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-slate-700">Total Paid</h3>
                            <DollarSign className="w-5 h-5 text-green-600" />
                        </div>
                        <p className="text-3xl font-bold text-green-600">
                            {formatCurrency(totalPaid)}
                        </p>
                    </div>

                    {/* Outstanding Balance */}
                    <div className={`rounded-2xl backdrop-blur-xl border-2 shadow-lg p-6 ${
                        hasOutstandingBalance
                            ? 'bg-red-50/60 border-red-400'
                            : 'bg-white/60 border-green-400'
                    }`}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-slate-900">Outstanding Balance</h3>
                            <AlertCircle className={`w-5 h-5 ${hasOutstandingBalance ? 'text-red-600' : 'text-green-600'}`} />
                        </div>
                        <p className={`text-3xl font-bold ${hasOutstandingBalance ? 'text-red-600' : 'text-green-600'}`}>
                            {formatCurrency(balance)}
                        </p>
                        {hasOutstandingBalance && (
                            <p className="text-xs font-medium text-red-700 mt-2">
                                Payment required
                            </p>
                        )}
                    </div>
                </div>

                {/* Payment History Table */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                    <div className="p-6 border-b border-white/40">
                        <h3 className="text-xl font-bold text-slate-900">Payment History</h3>
                    </div>
                    
                    {payments && payments.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-white/40">
                                <thead className="bg-white/40 backdrop-blur-sm">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Receipt #
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Date
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Amount
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Description
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white/20 divide-y divide-white/40">
                                    {payments.map((payment) => (
                                        <tr key={payment.id} className="hover:bg-white/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm font-bold text-slate-900">
                                                    #{payment.id}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm text-slate-900">
                                                    {formatDate(payment.payment_date)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm font-bold text-green-600">
                                                    {formatCurrency(payment.amount)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-slate-900">
                                                    {payment.remarks || 'Payment received'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <DollarSign className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <p className="text-slate-700 font-medium text-lg">No payments recorded yet.</p>
                            <p className="text-sm text-slate-600 mt-2">Payment records will appear here once payments are received.</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

