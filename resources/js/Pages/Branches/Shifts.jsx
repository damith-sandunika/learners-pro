import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { DoorOpen, DoorClosed, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';

const fmt = (v) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 }).format(v || 0);

export default function BranchShifts({ shifts, reopenRequests, currentShift, branches, today }) {
    const user = usePage().props.auth.user;
    const isOwner = Boolean(user?.is_owner);

    const openForm = useForm({ branch_id: branches?.[0]?.id || '', opening_cash: 0, notes: '' });
    const closeForm = useForm({ closing_cash: currentShift?.opening_cash || 0, notes: '' });
    const reopenForm = useForm({ branch_id: currentShift?.branch_id || branches?.[0]?.id || '', reason: '' });

    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900';

    return (
        <AuthenticatedLayout pageTitle="Branch Open / Close & Reopen Requests" pageSubtitle={`Daily branch shift control for ${today}`}>
            <Head title="Branch Open / Close" />

            <div className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {(!currentShift || currentShift.status === 'closed') && (
                        <form onSubmit={(e) => { e.preventDefault(); openForm.post(route('branch-shifts.open'), { preserveScroll: true }); }} className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
                            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700"><DoorOpen className="w-4 h-4" /><span>Open Branch for Today</span></div>
                            {branches && (
                                <select required value={openForm.data.branch_id} onChange={(e) => openForm.setData('branch_id', e.target.value)} className={fieldCls}>
                                    <option value="">Select Branch</option>
                                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            )}
                            <div className="grid grid-cols-2 gap-2.5">
                                <input type="number" min="0" step="0.01" placeholder="Opening Cash" value={openForm.data.opening_cash} onChange={(e) => openForm.setData('opening_cash', e.target.value)} className={fieldCls} />
                                <input placeholder="Notes" value={openForm.data.notes} onChange={(e) => openForm.setData('notes', e.target.value)} className={fieldCls} />
                            </div>
                            <button type="submit" disabled={openForm.processing} className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold">Open Branch</button>
                        </form>
                    )}

                    {currentShift && currentShift.status === 'open' && (
                        <form onSubmit={(e) => { e.preventDefault(); closeForm.post(route('branch-shifts.close', currentShift.id), { preserveScroll: true }); }} className="bg-white rounded-xl border border-rose-200 shadow-xs p-4 space-y-3">
                            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-700"><DoorClosed className="w-4 h-4" /><span>Close Active Branch ({currentShift.branch?.name})</span></div>
                            <div className="grid grid-cols-2 gap-2.5">
                                <input type="number" min="0" step="0.01" placeholder="Closing Cash" value={closeForm.data.closing_cash} onChange={(e) => closeForm.setData('closing_cash', e.target.value)} className={fieldCls} />
                                <input placeholder="Closing Notes" value={closeForm.data.notes} onChange={(e) => closeForm.setData('notes', e.target.value)} className={fieldCls} />
                            </div>
                            <button type="submit" disabled={closeForm.processing} className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold">Close Branch</button>
                        </form>
                    )}

                    <form onSubmit={(e) => { e.preventDefault(); reopenForm.post(route('branch-shifts.reopen-request'), { preserveScroll: true, onSuccess: () => reopenForm.reset('reason') }); }} className="bg-white rounded-xl border border-amber-200 shadow-xs p-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700"><RotateCcw className="w-4 h-4" /><span>Request Branch Reopen</span></div>
                        {branches && (
                            <select required value={reopenForm.data.branch_id} onChange={(e) => reopenForm.setData('branch_id', e.target.value)} className={fieldCls}>
                                <option value="">Select Branch</option>
                                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                        )}
                        <input required placeholder="Reason for reopening branch..." value={reopenForm.data.reason} onChange={(e) => reopenForm.setData('reason', e.target.value)} className={fieldCls} />
                        <button type="submit" disabled={reopenForm.processing} className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold">Submit Reopen Request</button>
                    </form>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100"><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Branch Reopen Requests</h3></div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Date', 'Branch', 'Requested By', 'Reason', 'Status', 'Action'].map((h) => <th key={h} className={`px-3.5 py-2.5 text-[11px] font-bold text-slate-600 uppercase ${h === 'Action' ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(reopenRequests?.data || []).map((req) => (
                                    <tr key={req.id}>
                                        <td className="px-3.5 py-2.5">{req.request_date}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{req.branch?.name || '—'}</td>
                                        <td className="px-3.5 py-2.5">{req.requested_by?.name || '—'}</td>
                                        <td className="px-3.5 py-2.5">{req.reason}</td>
                                        <td className="px-3.5 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : req.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'}`}>{req.status}</span></td>
                                        <td className="px-3.5 py-2.5 text-right space-x-1">
                                            {isOwner && req.status === 'pending' && (
                                                <>
                                                    <button type="button" onClick={() => router.post(route('branch-shifts.reopen-review', req.id), { status: 'approved' })} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold"><CheckCircle2 className="w-3.5 h-3.5" />Approve</button>
                                                    <button type="button" onClick={() => router.post(route('branch-shifts.reopen-review', req.id), { status: 'rejected' })} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold"><XCircle className="w-3.5 h-3.5" />Reject</button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {(reopenRequests?.data || []).length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-400">No reopen requests yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100"><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Branch Shift History</h3></div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Date', 'Branch', 'Opened By', 'Opening', 'Closing', 'Status'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(shifts?.data || []).map((s) => (
                                    <tr key={s.id}>
                                        <td className="px-3.5 py-2.5">{s.shift_date}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{s.branch?.name || '—'}</td>
                                        <td className="px-3.5 py-2.5">{s.opened_by?.name || '—'}</td>
                                        <td className="px-3.5 py-2.5">{fmt(s.opening_cash)}</td>
                                        <td className="px-3.5 py-2.5">{s.closing_cash !== null ? fmt(s.closing_cash) : '—'}</td>
                                        <td className="px-3.5 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${s.status === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>{s.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
