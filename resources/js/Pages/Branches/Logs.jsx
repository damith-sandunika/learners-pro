import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Clock, CheckCircle2, XCircle, Filter } from 'lucide-react';

export default function BranchLogs({ tab, branches, logs, reopenRequests, pendingReopenCount, filters }) {
    const [branchId, setBranchId] = useState(filters?.branch_id || '');
    const [date, setDate] = useState(filters?.date || '');
    const [requestStatus, setRequestStatus] = useState(filters?.request_status || '');

    const switchTab = (nextTab) => {
        router.get(route('branch-logs.index'), { tab: nextTab, branch_id: branchId, date, request_status: requestStatus }, { preserveState: true });
    };

    const applyFilter = (e) => {
        e.preventDefault();
        router.get(route('branch-logs.index'), { tab, branch_id: branchId, date, request_status: requestStatus }, { preserveState: true });
    };

    const review = (id, status) => {
        const admin_notes = status === 'rejected' ? window.prompt('Rejection reason (optional):') : '';
        router.post(route('branch-shifts.reopen-review', id), { status, admin_notes }, { preserveScroll: true });
    };

    const isReopen = tab === 'reopen_requests';

    return (
        <AuthenticatedLayout
            pageTitle={isReopen ? 'Branch Shift Re-Open Requests' : 'Activity & Shift Logs'}
            pageSubtitle={isReopen ? 'Review, approve, or reject branch daily shift re-open requests across branches' : 'Monitor all activity, audit trail, and shift history across branches'}
        >
            <Head title={isReopen ? 'Re-Open Requests' : 'Branch Activity & Shift Logs'} />
            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                    <button type="button" onClick={() => switchTab('logs')} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${!isReopen ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
                        <Clock className="w-3.5 h-3.5" /> Activity & Shift Logs
                    </button>
                    <button type="button" onClick={() => switchTab('reopen_requests')} className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${isReopen ? 'bg-blue-600 text-white shadow-xs' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
                        <span>Re-Open Requests</span>
                        {pendingReopenCount > 0 && <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-white">{pendingReopenCount}</span>}
                    </button>
                </div>

                <form onSubmit={applyFilter} className="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3 grid grid-cols-7 sm:grid-cols-4 gap-1.5 sm:gap-2.5 items-end">
                    <div className="col-span-2 sm:col-span-1">
                        <label className="hidden sm:block text-[11px] font-bold text-slate-500 mb-1">Branch</label>
                        <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs">
                            <option value="">Branches</option>
                            {(branches || []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                        <label className="hidden sm:block text-[11px] font-bold text-slate-500 mb-1">Date</label>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs" />
                    </div>
                    {isReopen && (
                        <div className="col-span-2 sm:col-span-1">
                            <label className="hidden sm:block text-[11px] font-bold text-slate-500 mb-1">Request Status</label>
                            <select value={requestStatus} onChange={(e) => setRequestStatus(e.target.value)} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs">
                                <option value="">Status</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>
                    )}
                    <button type="submit" title="Apply Filter" className="col-span-1 inline-flex items-center justify-center gap-1.5 px-2 sm:px-4 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold">
                        <Filter className="w-3.5 h-3.5" /><span className="hidden sm:inline">Filter</span>
                    </button>
                </form>

                {!isReopen ? (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-xs">
                                <thead className="bg-slate-50"><tr>{['Date & Time', 'Branch', 'Staff / User', 'Action', 'Description'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {(logs?.data || []).map((log) => (
                                        <tr key={log.id} className="hover:bg-slate-50/70">
                                            <td className="px-3.5 py-2.5 whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                                            <td className="px-3.5 py-2.5 font-bold">{log.branch?.name || 'Company Wide'}</td>
                                            <td className="px-3.5 py-2.5">{log.user?.name || 'System'}</td>
                                            <td className="px-3.5 py-2.5"><span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold uppercase">{log.action.replace('_', ' ')}</span></td>
                                            <td className="px-3.5 py-2.5 text-slate-700">{log.description}</td>
                                        </tr>
                                    ))}
                                    {(logs?.data || []).length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No branch activity logs found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-xs">
                                <thead className="bg-slate-50"><tr>{['Date', 'Branch', 'Requested By', 'Reason', 'Status', 'Reviewed By', 'Actions'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {(reopenRequests?.data || []).map((req) => (
                                        <tr key={req.id} className="hover:bg-slate-50/70">
                                            <td className="px-3.5 py-2.5 font-bold whitespace-nowrap">{req.request_date}</td>
                                            <td className="px-3.5 py-2.5 font-bold">{req.branch?.name}</td>
                                            <td className="px-3.5 py-2.5">{req.requested_by?.name}</td>
                                            <td className="px-3.5 py-2.5">{req.reason}</td>
                                            <td className="px-3.5 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${req.status === 'pending' ? 'bg-amber-100 text-amber-800' : req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{req.status}</span></td>
                                            <td className="px-3.5 py-2.5 text-slate-500">{req.reviewed_by?.name || '—'}</td>
                                            <td className="px-3.5 py-2.5 whitespace-nowrap">
                                                {req.status === 'pending' && (
                                                    <div className="flex items-center gap-1.5">
                                                        <button type="button" onClick={() => review(req.id, 'approved')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"><CheckCircle2 className="w-3 h-3" />Approve</button>
                                                        <button type="button" onClick={() => review(req.id, 'rejected')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700"><XCircle className="w-3 h-3" />Reject</button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {(reopenRequests?.data || []).length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No re-open requests found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
