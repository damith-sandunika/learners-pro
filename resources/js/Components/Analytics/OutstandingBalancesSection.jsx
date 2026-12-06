import { Link } from '@inertiajs/react';
import { Download, AlertTriangle } from 'lucide-react';

export default function OutstandingBalancesSection({ balances, isSaasAdmin, formatCurrency, exportUrl }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-md">
                        <AlertTriangle className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Outstanding Balances</h2>
                    <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-sm font-bold border border-red-300">
                        &gt;50% Pending
                    </span>
                </div>
                <a
                    href={exportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl"
                >
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                </a>
            </div>

            {balances && balances.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full divide-y divide-slate-200">
                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                            <tr>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Student Name</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">NIC</th>
                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Phone</th>
                                {isSaasAdmin && <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Branch</th>}
                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Package Price</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Paid Amount</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Balance</th>
                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">% Pending</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {balances.map((student) => (
                                <tr key={student.student_id} className="hover:bg-white/60 transition-colors">
                                    <td className="px-4 py-3 text-sm font-bold text-slate-900">
                                        <Link href={route('students.show', student.student_id)} className="text-indigo-600 hover:text-indigo-700">
                                            {student.student_name}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-slate-900">{student.nic || '-'}</td>
                                    <td className="px-4 py-3 text-sm text-slate-900">{student.phone || '-'}</td>
                                    {isSaasAdmin && <td className="px-4 py-3 text-sm text-slate-900">{student.branch_name}</td>}
                                    <td className="px-4 py-3 text-sm text-slate-900 text-right">{formatCurrency(student.package_price)}</td>
                                    <td className="px-4 py-3 text-sm text-green-600 font-bold text-right">{formatCurrency(student.paid_amount)}</td>
                                    <td className="px-4 py-3 text-sm text-red-600 font-bold text-right">{formatCurrency(student.balance)}</td>
                                    <td className="px-4 py-3 text-sm font-bold text-red-600 text-right">{student.percentage_pending}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-8">
                    <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-medium text-slate-600">No outstanding balances found (all students have paid 50% or more)</p>
                </div>
            )}
        </div>
    );
}
