/**
 * Instructor Salaries Page
 * 
 * Displays salary history for the logged-in instructor.
 * 
 * @package Resources\JS\Pages\Instructor
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { DollarSign, Calendar } from 'lucide-react';

export default function Salaries({ expenses }) {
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

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-slate-900">
                    My Salaries
                </h2>
            }
        >
            <Head title="My Salaries - Sisira Driving Training School" />

            <div className="space-y-6">
                {/* Summary Card */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                            <DollarSign className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-slate-900">Salary History</h3>
                            <p className="text-sm font-medium text-slate-700">
                                View all your salary payments from Sisira Driving Training School
                            </p>
                        </div>
                    </div>
                </div>

                {/* Salary Table */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-white/40">
                            <thead className="bg-white/40 backdrop-blur-sm">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Amount
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Description
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Reference Period
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white/20 divide-y divide-white/40">
                                {expenses && expenses.data && expenses.data.length > 0 ? (
                                    expenses.data.map((expense) => (
                                        <tr key={expense.id} className="hover:bg-white/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-2">
                                                    <Calendar className="w-4 h-4 text-slate-600" />
                                                    <span className="text-sm font-bold text-slate-900">
                                                        {formatDate(expense.expense_date)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm font-bold text-slate-900">
                                                    {formatCurrency(expense.amount)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-bold text-slate-900">
                                                    {expense.description || 'Salary Payment'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm text-slate-700">
                                                    {expense.reference_period || '-'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <DollarSign className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-700 font-medium text-lg mb-1">No salary records found</p>
                                                <p className="text-slate-600 text-sm">Your salary history will appear here once payments are recorded.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {expenses && expenses.links && expenses.links.length > 3 && (
                        <div className="px-6 py-4 border-t border-white/40">
                            <div className="flex items-center justify-between">
                                <div className="text-sm font-bold text-slate-900">
                                    Showing {expenses.from} to {expenses.to} of {expenses.total} results
                                </div>
                                <div className="flex space-x-2">
                                    {expenses.links.map((link, index) => (
                                        <a
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 text-sm rounded-lg transition-all font-bold ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white shadow-lg'
                                                    : 'bg-white/60 text-slate-900 hover:bg-white/80 border border-white/40'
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

