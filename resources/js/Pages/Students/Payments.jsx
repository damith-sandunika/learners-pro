/**
 * Student Payments Page
 *
 * Displays financial summary and payment history.
 *
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import { DollarSign, FileText, AlertCircle } from "lucide-react";

export default function Payments({ student, payments = [] }) {
    /**
     * Format currency in LKR
     */
    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return "LKR 0";
        return new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: "LKR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    if (!student) {
        return (
            <AuthenticatedLayout>
                <Head title="Payments - Sisira Driving Training School" />
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                    <p className="text-slate-900 font-medium">
                        Student profile not found.
                    </p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const totalFee = student.package_price || 0;
    const totalPaid = student.paid_amount || 0;
    const balance = student.balance || 0;
    const hasOutstandingBalance = balance > 0;

    return (
        <AuthenticatedLayout>
            <Head title="Payments - Sisira Driving Training School" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                        Payment History
                    </h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">
                        Manage Payment History
                    </p>
                </div>
            </div>

            <div className="space-y-6 max-w-7xl mx-auto">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Total Fee */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-slate-700">
                                Total Fee
                            </h3>
                            <FileText className="w-5 h-5 text-slate-600" />
                        </div>
                        <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900">
                            {formatCurrency(totalFee)}
                        </p>
                    </div>

                    {/* Total Paid */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-slate-700">
                                Total Paid
                            </h3>
                            <DollarSign className="w-5 h-5 text-green-600" />
                        </div>
                        <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-green-600">
                            {formatCurrency(totalPaid)}
                        </p>
                    </div>

                    {/* Outstanding Balance */}
                    <div
                        className={`rounded-2xl backdrop-blur-xl border-2 shadow-sm p-6 ${
                            hasOutstandingBalance
                                ? "bg-red-50/60 border-red-400"
                                : "bg-white/60 border-green-400"
                        }`}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-medium text-slate-900">
                                Outstanding Balance
                            </h3>
                            <AlertCircle
                                className={`w-5 h-5 ${hasOutstandingBalance ? "text-red-600" : "text-green-600"}`}
                            />
                        </div>
                        <p
                            className={`text-3xl font-bold ${hasOutstandingBalance ? "text-red-600" : "text-green-600"}`}
                        >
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
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-white/40">
                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">
                            Payment History
                        </h3>
                    </div>

                    {payments && payments.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-white">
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
                                <tbody className="bg-white/20 divide-y divide-slate-200">
                                    {payments.map((payment) => (
                                        <tr
                                            key={payment.id}
                                            className="hover:bg-white/30 transition-colors"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm font-bold text-slate-900">
                                                    #{payment.id}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm text-slate-900">
                                                    {formatDate(
                                                        payment.payment_date,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm font-bold text-green-600">
                                                    {formatCurrency(
                                                        payment.amount,
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-slate-900">
                                                    {payment.remarks ||
                                                        "Payment received"}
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
                            <p className="text-slate-700 font-medium text-lg">
                                No payments recorded yet.
                            </p>
                            <p className="text-sm text-slate-600 mt-2">
                                Payment records will appear here once payments
                                are received.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
