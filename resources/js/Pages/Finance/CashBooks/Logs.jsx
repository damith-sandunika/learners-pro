import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, Filter } from 'lucide-react';

const fmt = (v) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 }).format(v || 0);

export default function CashBookLogs({ sessions, branches, staffMembers = [], filters = {} }) {
    const [branchId, setBranchId] = useState(filters.branchId || '');
    const [userId, setUserId] = useState(filters.userId || '');
    const [startDate, setStartDate] = useState(filters.startDate || '');
    const [endDate, setEndDate] = useState(filters.endDate || '');
    const [status, setStatus] = useState(filters.status || '');

    const applyFilters = (e) => {
        e.preventDefault();
        router.get(route('cash-books.logs'), {
            branch_id: branchId || null,
            user_id: userId || null,
            start_date: startDate || null,
            end_date: endDate || null,
            status: status || null,
        }, { preserveState: true, replace: true });
    };

    const fCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900';
    const backBtn = (
        <Link href={route('cash-books.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold shadow-xs">
            <ArrowLeft className="w-3.5 h-3.5" /><span>Back to Cash Book</span>
        </Link>
    );

    return (
        <AuthenticatedLayout pageTitle="Cash Book Logs" pageSubtitle="Audit history of all staff cash book sessions, bank deposits & carried-forward balances" headerActions={backBtn}>
            <Head title="Cash Book Logs" />

            <div className="space-y-4">
                <form onSubmit={applyFilters} className="bg-white rounded-xl border border-slate-200 shadow-xs p-2.5 sm:p-4 grid grid-cols-6 sm:grid-cols-6 gap-1.5 sm:gap-2.5 items-end">
                    {branches && (
                        <div className="col-span-3 sm:col-span-1"><label className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Branch</label><select value={branchId} onChange={(e) => setBranchId(e.target.value)} className={fCls}><option value="">Branches</option>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
                    )}
                    <div className={branches ? 'col-span-3 sm:col-span-1' : 'col-span-2 sm:col-span-1'}><label className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Staff</label><select value={userId} onChange={(e) => setUserId(e.target.value)} className={fCls}><option value="">Staff</option>{staffMembers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
                    <div className="col-span-2 sm:col-span-1"><label className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Start Date</label><input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={fCls} /></div>
                    <div className="col-span-2 sm:col-span-1"><label className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">End Date</label><input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={fCls} /></div>
                    <div className="col-span-1"><label className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className={fCls}><option value="">All</option><option value="open">Open</option><option value="closed">Closed</option></select></div>
                    <div className="col-span-1"><button type="submit" title="Filter" className="w-full px-2 sm:px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5"><Filter className="w-3.5 h-3.5" /><span className="hidden sm:inline">Filter</span></button></div>
                </form>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center"><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Cash Book Sessions</h3><span className="text-[11px] text-slate-400 font-bold">15 per page</span></div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Opened', 'Branch', 'Staff', 'Prev Bal', 'Float', 'Cash In', 'Card/Bank', 'Cash Out', 'Bank Dep', 'Carried Fwd', 'Closing', 'Status', 'Action'].map((h) => <th key={h} className="px-3 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase whitespace-nowrap">{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(sessions?.data || []).map((s) => (
                                    <tr key={s.id} className="hover:bg-slate-50/70">
                                        <td className="px-3 py-2.5 whitespace-nowrap">{new Date(s.opened_at).toLocaleDateString()}</td>
                                        <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{s.branch?.name || '—'}</td>
                                        <td className="px-3 py-2.5 whitespace-nowrap">{s.user?.name || '—'}</td>
                                        <td className="px-3 py-2.5">{fmt(s.previous_day_balance)}</td>
                                        <td className="px-3 py-2.5">{fmt(s.additional_opening_cash)}</td>
                                        <td className="px-3 py-2.5 text-emerald-600 font-bold">{fmt(s.total_cash_in)}</td>
                                        <td className="px-3 py-2.5 text-blue-600 font-bold">{fmt(Number(s.total_card_collected || 0) + Number(s.total_bank_collected || 0))}</td>
                                        <td className="px-3 py-2.5 text-rose-600 font-bold">{fmt(s.total_cash_out)}</td>
                                        <td className="px-3 py-2.5 font-bold">{fmt(s.deposited_to_bank)}</td>
                                        <td className="px-3 py-2.5 font-bold text-indigo-700">{fmt(s.carried_forward_cash)}</td>
                                        <td className="px-3 py-2.5 font-black">{s.closing_cash !== null ? fmt(s.closing_cash) : '—'}</td>
                                        <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${s.status === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>{s.status}</span></td>
                                        <td className="px-3 py-2.5 whitespace-nowrap"><Link href={route('cash-books.show', s.id)} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold hover:bg-blue-100 mr-1.5">Ledger ({s.entries_count})</Link><a href={route('cash-books.pdf', s.id)} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100">PDF</a></td>
                                    </tr>
                                ))}
                                {(sessions?.data || []).length === 0 && <tr><td colSpan={13} className="px-4 py-8 text-center text-slate-400">No cash book sessions found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
