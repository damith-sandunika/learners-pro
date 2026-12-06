import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { BookOpen, Lock, Printer, Wallet } from 'lucide-react';

const fmt = (v) => `LKR ${Number(v || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CashBooksIndex({ openSession, currentCashInDrawer = 0, prevClosingBalance = 0, sessions, branches }) {
    const lockedPrev = prevClosingBalance < 1 ? 0 : prevClosingBalance;
    const openForm = useForm({
        branch_id: branches?.[0]?.id || '',
        additional_opening_cash: '0.00',
        notes: '',
    });

    const submitOpen = (e) => {
        e.preventDefault();
        openForm.post(route('cash-books.open'), { preserveScroll: true });
    };

    const headerActions = (
        <div className="flex items-center gap-2">
            <Link href={route('cash-books.logs')} className="px-3.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl">
                All Cash Book Logs
            </Link>
            <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-xl border border-blue-100">
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
        </div>
    );

    return (
        <AuthenticatedLayout pageTitle="Staff Cash Register & Books" pageSubtitle="Individual daily staff registers, real-time cash flow & drawer reconciliation" headerActions={headerActions}>
            <Head title="Cash Book" />

            <div className="space-y-6">
                {openSession ? (
                    <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Wallet className="w-5 h-5" /></div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 uppercase tracking-wider">Active Shift Open</span>
                                        <span className="text-xs text-slate-400">Opened at {openSession.opened_at ? new Date(openSession.opened_at).toLocaleTimeString() : '—'}</span>
                                    </div>
                                    <h3 className="text-base font-black text-slate-800 mt-1">{openSession.user?.name}'s Cash Register ({openSession.branch?.name})</h3>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <Link href={route('cash-books.show', openSession.id)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs inline-flex items-center gap-1.5">
                                    <BookOpen className="w-4 h-4" /> View Cash Book
                                </Link>
                                <a href={route('cash-books.pdf', openSession.id)} target="_blank" rel="noreferrer" className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl inline-flex items-center gap-1.5">
                                    <Printer className="w-4 h-4" /> Print PDF
                                </a>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100">
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100"><span className="text-[10px] uppercase font-bold text-slate-400 block">Opening Balance</span><span className="text-sm font-black text-slate-700">{fmt(openSession.opening_cash)}</span></div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100"><span className="text-[10px] uppercase font-bold text-slate-500 block">Current Cash in Drawer</span><span className="text-sm font-black text-slate-900">{fmt(currentCashInDrawer)}</span></div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100"><span className="text-[10px] uppercase font-bold text-slate-400 block">Card Collected</span><span className="text-sm font-black text-slate-700">{fmt(openSession.total_card_collected)}</span></div>
                            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100"><span className="text-[10px] uppercase font-bold text-slate-400 block">Bank Collected</span><span className="text-sm font-black text-slate-700">{fmt(openSession.total_bank_collected)}</span></div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Lock className="w-5 h-5" /></div>
                                <div>
                                    <h3 className="text-base font-black text-slate-800">Open Your Cash Drawer Session</h3>
                                    <p className="text-xs text-slate-500 font-medium">Verify your carried-forward cash balance and start your daily register.</p>
                                </div>
                            </div>
                            <div className="bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-100 text-right">
                                <span className="text-[10px] text-slate-400 block uppercase font-bold">Previous Shift Closing Cash</span>
                                <span className="text-sm font-black text-slate-900">{fmt(lockedPrev)}</span>
                            </div>
                        </div>

                        <form onSubmit={submitOpen} className="pt-5 space-y-5">
                            <div className={`grid grid-cols-1 ${branches ? 'md:grid-cols-4' : 'md:grid-cols-3'} gap-4`}>
                                {branches && (
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1.5">Branch *</label>
                                        <select required value={openForm.data.branch_id} onChange={(e) => openForm.setData('branch_id', e.target.value)} className="w-full px-3 py-2.5 bg-white text-slate-800 text-xs font-bold rounded-xl border border-slate-200">
                                            <option value="">Select Branch</option>
                                            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                        </select>
                                    </div>
                                )}
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1.5">Previous Balance (Locked)</label>
                                    <input type="text" readOnly value={fmt(lockedPrev)} className="w-full px-3 py-2.5 bg-slate-100 text-slate-600 font-bold text-xs rounded-xl border border-slate-200 cursor-not-allowed" />
                                    <p className="text-[11px] text-slate-400 mt-1">Carried forward from last shift.</p>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1.5">+ Additional Cash / Float</label>
                                    <input type="number" step="0.01" min="0" value={openForm.data.additional_opening_cash} onChange={(e) => openForm.setData('additional_opening_cash', e.target.value)} className="w-full px-3 py-2.5 bg-white text-slate-800 font-bold text-xs rounded-xl border border-slate-200" />
                                    <p className="text-[11px] text-slate-400 mt-1">Extra cash or change added today.</p>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1.5">Opening Notes (Optional)</label>
                                    <input type="text" value={openForm.data.notes} onChange={(e) => openForm.setData('notes', e.target.value)} placeholder="e.g. Counter 1 shift" className="w-full px-3 py-2.5 bg-white text-slate-800 text-xs rounded-xl border border-slate-200" />
                                </div>
                            </div>
                            <div className="flex justify-end pt-2 border-t border-slate-100">
                                <button type="submit" disabled={openForm.processing} className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-2">
                                    <Lock className="w-3.5 h-3.5" /> Open Register
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Recent Cash Book Sessions</h3>
                        <Link href={route('cash-books.logs')} className="text-xs font-bold text-blue-600 hover:underline">Filter All Logs &rarr;</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Session', 'Branch', 'Staff', 'Opened', 'Opening', 'Cash In', 'Cash Out', 'Carry Forward', 'Status', 'Actions'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(sessions?.data || []).map((s) => (
                                    <tr key={s.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5 font-mono font-bold">#{s.id}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{s.branch?.name}</td>
                                        <td className="px-3.5 py-2.5">{s.user?.name}</td>
                                        <td className="px-3.5 py-2.5 whitespace-nowrap">{s.opened_at ? new Date(s.opened_at).toLocaleString() : '—'}</td>
                                        <td className="px-3.5 py-2.5 font-semibold">{fmt(s.opening_cash)}</td>
                                        <td className="px-3.5 py-2.5 font-bold text-emerald-600">{fmt(s.total_cash_in)}</td>
                                        <td className="px-3.5 py-2.5 font-bold text-rose-600">{fmt(s.total_cash_out)}</td>
                                        <td className="px-3.5 py-2.5 font-bold text-indigo-700">{fmt(s.carried_forward_cash)}</td>
                                        <td className="px-3.5 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${s.status === 'open' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{s.status}</span></td>
                                        <td className="px-3.5 py-2.5 whitespace-nowrap space-x-1.5">
                                            <Link href={route('cash-books.show', s.id)} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold hover:bg-blue-100">Ledger ({s.entries_count})</Link>
                                            <a href={route('cash-books.pdf', s.id)} target="_blank" rel="noreferrer" className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200">PDF</a>
                                        </td>
                                    </tr>
                                ))}
                                {(sessions?.data || []).length === 0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-slate-400">No cash book sessions recorded yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
