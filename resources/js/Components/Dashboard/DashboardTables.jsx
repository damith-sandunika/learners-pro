import { Link } from '@inertiajs/react';
import { Eye, UserPlus } from 'lucide-react';

export default function DashboardTables({ isSaasAdmin, displayStats, formatCurrency }) {
    if (isSaasAdmin && displayStats.branchPerformance?.length > 0) {
        return (
            <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4">
                <h2 className="text-sm font-extrabold text-slate-900 mb-3">Branch Performance - Current Month</h2>
                <div className="overflow-x-auto">
                    <table className="w-full divide-y divide-slate-200 text-xs">
                        <thead>
                            <tr className="bg-slate-50">
                                <th className="text-left py-2.5 px-3 font-bold text-slate-600 uppercase tracking-wider">Branch Name</th>
                                <th className="text-right py-2.5 px-3 font-bold text-slate-600 uppercase tracking-wider">Students</th>
                                <th className="text-right py-2.5 px-3 font-bold text-slate-600 uppercase tracking-wider">Monthly Revenue</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {displayStats.branchPerformance.map((branch, index) => (
                                <tr key={branch.branch_id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="py-2.5 px-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-[11px] font-bold shrink-0">
                                                {index + 1}
                                            </div>
                                            <span className="font-semibold text-slate-900">{branch.branch_name}</span>
                                        </div>
                                    </td>
                                    <td className="py-2.5 px-3 text-right text-slate-700 font-medium">{branch.student_count}</td>
                                    <td className="py-2.5 px-3 text-right text-slate-900 font-bold">{formatCurrency(branch.monthly_revenue)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    if (!isSaasAdmin && displayStats.recentStudents?.length > 0) {
        return (
            <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-extrabold text-slate-900">Recent Students</h2>
                    <Link href={route('students.index')} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">View All</Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full divide-y divide-slate-200 text-xs">
                        <thead>
                            <tr className="bg-slate-50">
                                <th className="text-left py-2.5 px-3 font-bold text-slate-600 uppercase tracking-wider">Student</th>
                                <th className="text-left py-2.5 px-3 font-bold text-slate-600 uppercase tracking-wider">Phone</th>
                                <th className="text-left py-2.5 px-3 font-bold text-slate-600 uppercase tracking-wider">Category</th>
                                <th className="text-right py-2.5 px-3 font-bold text-slate-600 uppercase tracking-wider">Balance</th>
                                <th className="text-center py-2.5 px-3 font-bold text-slate-600 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {displayStats.recentStudents.map((student) => (
                                <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="py-2.5 px-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
                                                {student.profile_picture ? (
                                                    <img src={`/storage/${student.profile_picture}`} alt={student.full_name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <UserPlus className="w-3.5 h-3.5 text-slate-400" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <span className="block font-bold text-slate-900 truncate">{student.full_name}</span>
                                                <span className="block text-[11px] font-medium text-slate-500">{student.index_number}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-2.5 px-3 text-left text-slate-700 font-medium whitespace-nowrap">{student.phone || 'N/A'}</td>
                                    <td className="py-2.5 px-3 text-left">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-100 text-indigo-800">
                                            {student.license_category}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-right font-bold">
                                        <span className={student.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}>
                                            {formatCurrency(student.balance)}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-center">
                                        <Link href={route('students.show', student.id)} className="inline-flex items-center p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50">
                                            <Eye className="w-5 h-5" />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    return null;
}
