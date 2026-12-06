import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, Printer, Plus, Minus, Lock, X, Wallet } from 'lucide-react';

const fmt = (v) => `LKR ${Number(v || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CashBookShow({ session, entries, currentCashInDrawer = 0, pettyCashBalance = 0, pettyCashLogs = [], bankAccounts = [] }) {
    const [modal, setModal] = useState(null); // 'in' | 'out' | 'close' | null
    const entryForm = useForm({ direction: 'in', payment_method: 'cash', amount: '', reference_no: '', description: '' });
    const closeForm = useForm({
        closing_cash: String(currentCashInDrawer || 0),
        deposited_to_bank: '0',
        company_bank_account_id: bankAccounts?.[0]?.id || '',
        notes: '',
    });

    const openEntryModal = (dir) => {
        entryForm.setData({ direction: dir, payment_method: 'cash', amount: '', reference_no: '', description: '' });
        setModal(dir);
    };

    const submitEntry = (e) => {
        e.preventDefault();
        entryForm.post(route('cash-books.entry', session.id), { preserveScroll: true, onSuccess: () => setModal(null) });
    };

    const submitClose = (e) => {
        e.preventDefault();
        closeForm.post(route('cash-books.close', session.id), { onSuccess: () => setModal(null) });
    };

    const headerActions = (
        <div className="flex flex-wrap items-center gap-2">
            {session.status === 'open' && (
                <>
                    <button type="button" onClick={() => openEntryModal('in')} className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1"><Plus className="w-3.5 h-3.5" />Cash In</button>
                    <button type="button" onClick={() => openEntryModal('out')} className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1"><Minus className="w-3.5 h-3.5" />Cash Out</button>
                    <button type="button" onClick={() => setModal('close')} className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1"><Lock className="w-3.5 h-3.5" />Close Register</button>
                </>
            )}
            <a href={route('cash-books.pdf', session.id)} target="_blank" rel="noreferrer" className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl inline-flex items-center gap-1.5">
                <Printer className="w-3.5 h-3.5" /> Print PDF
            </a>
            <Link href={route('cash-books.index')} className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl inline-flex items-center gap-1.5">
                <ArrowLeft className="w-3.5 h-3.5" /> Back
            </Link>
        </div>
    );

    return (
        <AuthenticatedLayout pageTitle={`${session.user?.name || 'Staff'}'s Cash Book`} pageSubtitle={`Branch: ${session.branch?.name || '—'} | Session: #${session.id} | Started: ${session.opened_at ? new Date(session.opened_at).toLocaleString() : '—'}`} headerActions={headerActions}>
            <Head title={`Cash Book #${session.id}`} />

            <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Opening Cash</span>
                        <span className="text-xl font-black text-slate-800">{fmt(session.opening_cash)}</span>
                        <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-500"><span>Prev shift:</span><span className="font-bold text-slate-700">{fmt(session.previous_day_balance)}</span></div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Drawer Cash (In-Hand)</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${session.status === 'open' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{session.status}</span>
                        </div>
                        <span className="text-xl font-black text-slate-900">{fmt(currentCashInDrawer)}</span>
                        <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-500">
                            <span>Card: <strong className="text-slate-700">{fmt(session.total_card_collected)}</strong></span>
                            <span>Bank: <strong className="text-slate-700">{fmt(session.total_bank_collected)}</strong></span>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Total Cash Out</span>
                        <span className="text-xl font-black text-rose-600">{fmt(session.total_cash_out)}</span>
                        <div className="mt-2 pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-500"><span>Cash In:</span><span className="font-bold text-emerald-700">{fmt(session.total_cash_in)}</span></div>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-5 rounded-2xl border border-emerald-200 shadow-xs">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Branch Petty Cash</span>
                            <Wallet className="w-4 h-4 text-emerald-600" />
                        </div>
                        <span className="text-xl font-black text-emerald-900">{fmt(pettyCashBalance)}</span>
                        <div className="mt-2 pt-2 border-t border-emerald-200/70 text-[11px] text-emerald-700 font-semibold">
                            Topped up by Owner • Used for Petty Cash expenses
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Real-Time Ledger Entries</h3>
                        <span className="text-[11px] text-slate-400 font-bold">15 per page</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">Date &amp; Time</th>
                                    <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">Ref #</th>
                                    <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">Description</th>
                                    <th className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">User</th>
                                    <th className="px-3.5 py-2.5 text-right text-[11px] font-bold text-slate-600 uppercase">Amount</th>
                                    <th className="px-3.5 py-2.5 text-right text-[11px] font-bold text-slate-600 uppercase">Running Balance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {(entries?.data || []).map((e) => {
                                    const isIn = e.direction === 'in';
                                    return (
                                        <tr key={e.id} className="hover:bg-slate-50/70">
                                            <td className="px-3.5 py-2.5 whitespace-nowrap">{new Date(e.created_at).toLocaleString()}</td>
                                            <td className="px-3.5 py-2.5 font-mono whitespace-nowrap">{e.reference_no || '—'}</td>
                                            <td className="px-3.5 py-2.5">{e.description}</td>
                                            <td className="px-3.5 py-2.5 text-slate-500">{e.user?.name || '—'}</td>
                                            <td className={`px-3.5 py-2.5 text-right font-extrabold whitespace-nowrap ${isIn ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                {isIn ? '+ ' : '- '}{fmt(e.amount)}
                                            </td>
                                            <td className="px-3.5 py-2.5 text-right font-black text-slate-900 whitespace-nowrap">{fmt(e.running_balance)}</td>
                                        </tr>
                                    );
                                })}
                                {(entries?.data || []).length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No entries recorded yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                {pettyCashLogs.length > 0 && (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Recent Petty Cash Flow</h3>
                            <span className="text-[11px] text-emerald-700 font-bold">Balance: {fmt(pettyCashBalance)}</span>
                        </div>
                        <div className="divide-y divide-slate-100 text-xs">
                            {pettyCashLogs.map((log) => {
                                const isTopUp = log.action === 'top_up';
                                const amt = log.new_values?.amount ?? 0;
                                return (
                                    <div key={log.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                                        <div>
                                            <p className="font-bold text-slate-900">{log.reference_no} — <span className="font-normal text-slate-600">{log.reason}</span></p>
                                            <p className="text-[11px] text-slate-400">{new Date(log.created_at).toLocaleString()} • {log.user?.name || 'System'}</p>
                                        </div>
                                        <span className={`font-extrabold whitespace-nowrap ${isTopUp ? 'text-emerald-600' : 'text-rose-600'}`}>
                                            {isTopUp ? '+ ' : '- '}{fmt(amt)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {(modal === 'in' || modal === 'out') && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-base font-black text-slate-800">{modal === 'in' ? 'Add Cash / Receipt into Drawer' : 'Record Cash Out / Expense'}</h3>
                            <button type="button" onClick={() => setModal(null)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
                        </div>
                        <form onSubmit={submitEntry} className="space-y-3.5">
                            {modal === 'in' && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Payment Method</label>
                                    <select value={entryForm.data.payment_method} onChange={(e) => entryForm.setData('payment_method', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold">
                                        <option value="cash">Cash</option><option value="card">Card POS</option><option value="bank">Bank Transfer</option>
                                    </select>
                                </div>
                            )}
                            <div><label className="block text-xs font-bold text-slate-700 mb-1">Amount (LKR) *</label><input type="number" step="0.01" min="0.01" required value={entryForm.data.amount} onChange={(e) => entryForm.setData('amount', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold" /></div>
                            <div><label className="block text-xs font-bold text-slate-700 mb-1">Reference #</label><input value={entryForm.data.reference_no} onChange={(e) => entryForm.setData('reference_no', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" /></div>
                            <div><label className="block text-xs font-bold text-slate-700 mb-1">Description *</label><input required value={entryForm.data.description} onChange={(e) => entryForm.setData('description', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" /></div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setModal(null)} className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold">Cancel</button>
                                <button type="submit" disabled={entryForm.processing} className="px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold">Record Entry</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {modal === 'close' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-base font-black text-slate-800">Close Cash Book &amp; Reconcile</h3>
                            <button type="button" onClick={() => setModal(null)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
                        </div>
                        <form onSubmit={submitClose} className="space-y-3.5">
                            <div><label className="block text-xs font-bold text-slate-700 mb-1">Actual Cash Counted (LKR) *</label><input type="number" step="0.01" min="0" required value={closeForm.data.closing_cash} onChange={(e) => closeForm.setData('closing_cash', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold" /></div>
                            <div><label className="block text-xs font-bold text-slate-700 mb-1">Deposited to Bank (LKR)</label><input type="number" step="0.01" min="0" value={closeForm.data.deposited_to_bank} onChange={(e) => closeForm.setData('deposited_to_bank', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold" /></div>
                            {Number(closeForm.data.deposited_to_bank) > 0 && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Target Bank Account *</label>
                                    <select required value={closeForm.data.company_bank_account_id} onChange={(e) => closeForm.setData('company_bank_account_id', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold">
                                        {bankAccounts.map((b) => <option key={b.id} value={b.id}>{b.bank_name} ({b.account_number})</option>)}
                                    </select>
                                </div>
                            )}
                            <div><label className="block text-xs font-bold text-slate-700 mb-1">Closing Notes</label><input value={closeForm.data.notes} onChange={(e) => closeForm.setData('notes', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" /></div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setModal(null)} className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold">Cancel</button>
                                <button type="submit" disabled={closeForm.processing} className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">Close Register</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
