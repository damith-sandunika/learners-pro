import { Link, router } from '@inertiajs/react';
import { DollarSign } from 'lucide-react';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export default function PaymentsTable({ payments }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-200/50 backdrop-blur-sm">
                        <tr>
                            {['Date', 'Student', 'Amount', 'Remarks'].map(h => (
                                <th key={h} className="px-3 py-2 md:px-6 md:py-3 text-left text-xs text-slate-900 uppercase font-bold">{h}</th>
                            ))}
                            <th className="px-3 py-2 md:px-6 md:py-3 text-right text-xs text-slate-900 uppercase font-bold">Actions</th>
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
                                    <td className="px-3 py-2 md:px-6 md:py-4 text-xs md:text-sm text-slate-700">{payment.remarks || '-'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => window.open(route('payments.receipt', payment.id), '_blank')} className="text-indigo-600 hover:text-indigo-900 mr-4 font-bold">
                                            Print
                                        </button>
                                        {!payment.deleted_at ? (
                                            <button
                                                onClick={() => {
                                                    if (confirm("Are you sure you want to reverse this payment? This will deduct the amount from the student's balance.")) {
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

            {payments.links && payments.links.length > 3 && (
                <div className="px-3 py-3 md:px-6 md:py-4 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-slate-700">Showing {payments.from} to {payments.to} of {payments.total} results</div>
                        <div className="flex space-x-2">
                            {payments.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    className={`px-3 py-2 text-sm rounded-lg ${
                                        link.active ? 'bg-indigo-600 text-white' : 'bg-white/60 text-slate-700 hover:bg-white/80 border border-white/40'
                                    } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
