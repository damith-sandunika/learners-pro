import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { BookOpen, History, Lock, Unlock, Eye } from 'lucide-react';

const fmt = (v) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 }).format(v || 0);

export default function CashBookIndex({ openSession, prevClosingBalance = 0, sessions, branches, bankAccounts = [] }) {
    const openForm = useForm({ branch_id: branches?.[0]?.id || '', additional_opening_cash: 0, notes: '' });
    const entryForm = useForm({ direction: 'in', payment_method: 'cash', amount: '', reference_no: '', description: '' });
    const closeForm = useForm({ closing_cash: '', deposited_to_bank: 0, company_bank_account_id: bankAccounts?.[0]?.id || '', notes: '' });

    const currentBalance = openSession
        ? Number(openSession.opening_cash || 0) + Number(openSession.total_cash_in || 0) - Number(openSession.total_cash_out || 0)
        : 0;

    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900';

    const headerActions = (
        <div className="flex items-center gap-2">
            {openSession && (
                <Link href={route('cash-books.show', openSession.id)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs">
                    <Eye className="w-3.5 h-3.5" /><span>Live Ledger</span>
                </Link>
            )}
            <Link href={route('cash-books.logs')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold shadow-xs">
                <History className="w-3.5 h-3.5" /><span>Cash Book Logs</span>
            </Link>
        </div>
    );

    return (
        <AuthenticatedLayout pageTitle="Cash Book" pageSubtitle="Daily cash drawer, carry-forward balance, bank deposits & live ledger" headerActions={headerActions}>
            <Head title="Cash Book" />

            <div className="space-y-4">
                {!openSession ? (
                    <form onSubmit={(e) => { e.preventDefault(); openForm.post(route('cash-books.open'), { preserveScroll: true }); }} className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 max-w-xl space-y-3">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900"><Unlock className="w-4 h-4 text-emerald-600" /><span>Open Cash Book Session</span></div>
                        <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-xs flex justify-between items-center">
                            <span className="font-bold text-indigo-800">Previous Day Carried Forward:</span>
                            <span className="font-black text-indigo-900">{fmt(prevClosingBalance)}</span>
                        </div>
                        {branches && (
                            <div>
                                <label className="block text-[11px] font-bold text-slate-600 mb-1">Branch *</label>
                                <select required value={openForm.data.branch_id} onChange={(e) => openForm.setData('branch_id', e.target.value)} className={fieldCls}>
                                    <option value="">Select Branch</option>
                                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                        )}
                        <div><label className="block text-[11px] font-bold text-slate-600 mb-1">Additional Opening Float (LKR)</label><input type="number" min="0" step="0.01" value={openForm.data.additional_opening_cash} onChange={(e) => openForm.setData('additional_opening_cash', e.target.value)} className={fieldCls} /></div>
                        <div><label className="block text-[11px] font-bold text-slate-600 mb-1">Notes</label><input value={openForm.data.notes} onChange={(e) => openForm.setData('notes', e.target.value)} className={fieldCls} /></div>
                        <button type="submit" disabled={openForm.processing} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold">Open Cash Book</button>
                    </form>
                ) : (
                    <>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                            <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Opening</p><p className="text-sm font-black text-slate-900">{fmt(openSession.opening_cash)}</p></div>
                            <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Cash In</p><p className="text-sm font-black text-emerald-600">{fmt(openSession.total_cash_in)}</p></div>
                            <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Card</p><p className="text-sm font-black text-blue-600">{fmt(openSession.total_card_collected)}</p></div>
                            <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Bank</p><p className="text-sm font-black text-violet-600">{fmt(openSession.total_bank_collected)}</p></div>
                            <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Cash Out</p><p className="text-sm font-black text-rose-600">{fmt(openSession.total_cash_out)}</p></div>
                            <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-3"><p className="text-[10px] font-bold text-indigo-700 uppercase">Cash In Drawer</p><p className="text-sm font-black text-indigo-900">{fmt(currentBalance)}</p></div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <form onSubmit={(e) => { e.preventDefault(); entryForm.post(route('cash-books.entry', openSession.id), { preserveScroll: true, onSuccess: () => entryForm.reset('amount', 'reference_no', 'description') }); }} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
                                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-900"><BookOpen className="w-4 h-4 text-blue-600" /><span>Quick Entry</span></div>
                                <div className="grid grid-cols-3 gap-2">
                                    <select value={entryForm.data.direction} onChange={(e) => entryForm.setData('direction', e.target.value)} className={fieldCls}><option value="in">In (+)</option><option value="out">Out (-)</option></select>
                                    <select value={entryForm.data.payment_method} onChange={(e) => entryForm.setData('payment_method', e.target.value)} className={fieldCls}><option value="cash">Cash</option><option value="card">Card</option><option value="bank">Bank</option></select>
                                    <input type="number" min="1" step="0.01" required placeholder="Amount *" value={entryForm.data.amount} onChange={(e) => entryForm.setData('amount', e.target.value)} className={fieldCls} />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <input placeholder="Reference #" value={entryForm.data.reference_no} onChange={(e) => entryForm.setData('reference_no', e.target.value)} className={fieldCls} />
                                    <input required placeholder="Description *" value={entryForm.data.description} onChange={(e) => entryForm.setData('description', e.target.value)} className={fieldCls} />
                                </div>
                                <button type="submit" disabled={entryForm.processing} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold">Record Entry</button>
                            </form>

                            <form onSubmit={(e) => { e.preventDefault(); closeForm.post(route('cash-books.close', openSession.id), { preserveScroll: true }); }} className="bg-white rounded-xl border border-rose-200 p-4 space-y-2.5">
                                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-700"><Lock className="w-4 h-4" /><span>Close &amp; Deposit to Bank</span></div>
                                <div className="grid grid-cols-3 gap-2">
                                    <input type="number" min="0" step="0.01" required placeholder={`Cash (${currentBalance})`} value={closeForm.data.closing_cash} onChange={(e) => closeForm.setData('closing_cash', e.target.value)} className={fieldCls} />
                                    <input type="number" min="0" step="0.01" placeholder="Bank Deposit" value={closeForm.data.deposited_to_bank} onChange={(e) => closeForm.setData('deposited_to_bank', e.target.value)} className={fieldCls} />
                                    <select value={closeForm.data.company_bank_account_id} onChange={(e) => closeForm.setData('company_bank_account_id', e.target.value)} className={fieldCls}>
                                        <option value="">Select Bank</option>
                                        {bankAccounts.map((b) => <option key={b.id} value={b.id}>{b.bank_name}</option>)}
                                    </select>
                                </div>
                                <input placeholder="Closing notes" value={closeForm.data.notes} onChange={(e) => closeForm.setData('notes', e.target.value)} className={fieldCls} />
                                <button type="submit" disabled={closeForm.processing} className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold">Close Cash Book</button>
                            </form>
                        </div>
                    </>
                )}

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100"><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Recent Cash Book Sessions</h3></div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Opened', 'Branch', 'Opening', 'Cash In', 'Cash Out', 'Closing', 'Carried Fwd', 'Status', 'Action'].map((h) => <th key={h} className={`px-3.5 py-2.5 text-[11px] font-bold text-slate-600 uppercase ${h === 'Action' ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(sessions?.data || []).map((s) => (
                                    <tr key={s.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5">{new Date(s.opened_at).toLocaleDateString()}</td>
                                        <td className="px-3.5 py-2.5 font-semibold">{s.branch?.name || '—'}</td>
                                        <td className="px-3.5 py-2.5">{fmt(s.opening_cash)}</td>
                                        <td className="px-3.5 py-2.5 text-emerald-600 font-bold">{fmt(s.total_cash_in)}</td>
                                        <td className="px-3.5 py-2.5 text-rose-600 font-bold">{fmt(s.total_cash_out)}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{s.closing_cash !== null ? fmt(s.closing_cash) : '—'}</td>
                                        <td className="px-3.5 py-2.5 font-bold text-indigo-700">{fmt(s.carried_forward_cash)}</td>
                                        <td className="px-3.5 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${s.status === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>{s.status}</span></td>
                                        <td className="px-3.5 py-2.5 text-right"><Link href={route('cash-books.show', s.id)} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold hover:bg-blue-100">View Ledger</Link></td>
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
