import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Filter } from 'lucide-react';

export default function ChangeLogs({ logs, branches, filters }) {
    const [branchId, setBranchId] = useState(filters?.branch_id || '');
    const [reference, setReference] = useState(filters?.reference || '');
    const [module, setModule] = useState(filters?.module || '');
    const [startDate, setStartDate] = useState(filters?.start_date || '');
    const [endDate, setEndDate] = useState(filters?.end_date || '');

    const submit = (e) => {
        e.preventDefault();
        router.get(route('change-logs.index'), { branch_id: branchId, reference, module, start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    const quickDate = (offsetDays = 0) => {
        const d = new Date();
        d.setDate(d.getDate() + offsetDays);
        const iso = d.toISOString().slice(0, 10);
        setStartDate(iso);
        setEndDate(iso);
        router.get(route('change-logs.index'), { branch_id: branchId, reference, module, start_date: iso, end_date: iso }, { preserveState: true });
    };

    return (
        <AuthenticatedLayout pageTitle="System Change & Audit Log" pageSubtitle="Audit trail of financial adjustments, edits, and deletions across branches">
            <Head title="Change & Audit Log" />
            <div className="space-y-4">
                <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3.5 grid grid-cols-6 sm:grid-cols-6 gap-1.5 sm:gap-2.5 items-end">
                    <div className="col-span-2 sm:col-span-1">
                        <label className="hidden sm:block text-[11px] font-bold text-slate-500 uppercase mb-1">Branch</label>
                        <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs">
                            <option value="">Branches</option>
                            {(branches || []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                        <label className="hidden sm:block text-[11px] font-bold text-slate-500 uppercase mb-1">Reference</label>
                        <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Ref..." className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs" />
                    </div>
                    <div className="col-span-2 sm:col-span-1 flex gap-1">
                        <button type="button" onClick={() => quickDate(0)} className="flex-1 px-1.5 py-1.5 bg-slate-100 hover:bg-blue-100 text-slate-700 rounded-lg text-[10px] sm:text-xs font-bold">Today</button>
                        <button type="button" onClick={() => quickDate(-1)} className="flex-1 px-1.5 py-1.5 bg-slate-100 hover:bg-blue-100 text-slate-700 rounded-lg text-[10px] sm:text-xs font-bold">Yest</button>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                        <label className="hidden sm:block text-[11px] font-bold text-slate-500 uppercase mb-1">Start Date</label>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs" />
                    </div>
                    <div className="col-span-3 sm:col-span-1">
                        <label className="hidden sm:block text-[11px] font-bold text-slate-500 uppercase mb-1">End Date</label>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs" />
                    </div>
                    <button type="submit" title="Filter" className="col-span-1 inline-flex items-center justify-center gap-1.5 px-2 sm:px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold">
                        <Filter className="w-3.5 h-3.5" /><span className="hidden sm:inline">Filter</span>
                    </button>
                </form>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50">
                                <tr>{['No', 'Date & Time', 'Reference', 'Branch', 'Details (Reason / Changes)', 'User / Action'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {(logs?.data || []).map((log, idx) => (
                                    <tr key={log.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5 font-bold text-slate-400">{((logs.current_page - 1) * logs.per_page) + idx + 1}</td>
                                        <td className="px-3.5 py-2.5 whitespace-nowrap font-semibold">{new Date(log.created_at).toLocaleString()}</td>
                                        <td className="px-3.5 py-2.5 font-mono font-bold text-blue-600">{log.reference_no || `#${log.record_id || log.id}`}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{log.branch?.name || 'Company Wide'}</td>
                                        <td className="px-3.5 py-2.5">
                                            <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[10px] font-bold uppercase mr-1.5">{log.module}</span>
                                            <span className="text-slate-700">{log.reason || 'Recorded change'}</span>
                                        </td>
                                        <td className="px-3.5 py-2.5">
                                            <div className="font-bold text-slate-900">{log.user?.name || 'System'}</div>
                                            <span className="text-[10px] uppercase font-bold text-indigo-600">{log.action}</span>
                                        </td>
                                    </tr>
                                ))}
                                {(logs?.data || []).length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No change logs found for this period.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
