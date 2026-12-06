import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Landmark, Plus, ArrowDownLeft, ArrowUpRight, Star, Trash2, FileText, Printer, Power } from 'lucide-react';

const fmt = (v) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 }).format(v || 0);

export default function BankAccountsIndex({ accounts, transactions, totalBalance }) {
    const [showAdd, setShowAdd] = useState(false);
    const [txAccount, setTxAccount] = useState(null);

    const addForm = useForm({ bank_name: '', account_name: '', account_number: '', branch_name: '', swift_code: '', opening_balance: 0, is_default: false });
    const txForm = useForm({ type: 'deposit', amount: '', reference_number: '', description: '' });

    const submitAdd = (e) => {
        e.preventDefault();
        addForm.post(route('bank-accounts.store'), {
            preserveScroll: true,
            onSuccess: () => { setShowAdd(false); addForm.reset(); },
        });
    };

    const submitTx = (e) => {
        e.preventDefault();
        if (!txAccount) return;
        txForm.post(route('bank-accounts.transact', txAccount.id), {
            preserveScroll: true,
            onSuccess: () => { setTxAccount(null); txForm.reset(); },
        });
    };

    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900';

    const headerActions = (
        <button type="button" onClick={() => setShowAdd(!showAdd)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs">
            <Plus className="w-3.5 h-3.5" /><span>Add Bank Account</span>
        </button>
    );

    return (
        <AuthenticatedLayout pageTitle="Bank Accounts" pageSubtitle={`Total Active Balance: ${fmt(totalBalance)}`} headerActions={headerActions}>
            <Head title="Bank Accounts" />

            <div className="space-y-4">
                {showAdd && (
                    <form onSubmit={submitAdd} className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                        <div><label className="block text-[11px] font-bold text-slate-600 mb-1">Bank Name *</label><input required value={addForm.data.bank_name} onChange={(e) => addForm.setData('bank_name', e.target.value)} className={fieldCls} placeholder="e.g. Commercial Bank" /></div>
                        <div><label className="block text-[11px] font-bold text-slate-600 mb-1">Account Name *</label><input required value={addForm.data.account_name} onChange={(e) => addForm.setData('account_name', e.target.value)} className={fieldCls} /></div>
                        <div><label className="block text-[11px] font-bold text-slate-600 mb-1">Account Number *</label><input required value={addForm.data.account_number} onChange={(e) => addForm.setData('account_number', e.target.value)} className={fieldCls} /></div>
                        <div><label className="block text-[11px] font-bold text-slate-600 mb-1">Branch</label><input value={addForm.data.branch_name} onChange={(e) => addForm.setData('branch_name', e.target.value)} className={fieldCls} /></div>
                        <div><label className="block text-[11px] font-bold text-slate-600 mb-1">Opening Balance *</label><input type="number" min="0" step="0.01" required value={addForm.data.opening_balance} onChange={(e) => addForm.setData('opening_balance', e.target.value)} className={fieldCls} /></div>
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 pb-1.5"><input type="checkbox" checked={addForm.data.is_default} onChange={(e) => addForm.setData('is_default', e.target.checked)} className="rounded text-indigo-600" /> Set as Default</label>
                        <div className="sm:col-span-2 flex justify-end gap-2">
                            <button type="button" onClick={() => setShowAdd(false)} className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold">Cancel</button>
                            <button type="submit" disabled={addForm.processing} className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">Save Account</button>
                        </div>
                    </form>
                )}

                {txAccount && (
                    <form onSubmit={submitTx} className="bg-blue-50/70 rounded-xl border border-blue-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 items-end">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">Type ({txAccount.bank_name})</label>
                            <select value={txForm.data.type} onChange={(e) => txForm.setData('type', e.target.value)} className={fieldCls}>
                                <option value="deposit">Deposit (+)</option>
                                <option value="withdrawal">Withdrawal (-)</option>
                            </select>
                        </div>
                        <div><label className="block text-[11px] font-bold text-slate-700 mb-1">Amount *</label><input type="number" min="1" step="0.01" required value={txForm.data.amount} onChange={(e) => txForm.setData('amount', e.target.value)} className={fieldCls} /></div>
                        <div><label className="block text-[11px] font-bold text-slate-700 mb-1">Reference</label><input value={txForm.data.reference_number} onChange={(e) => txForm.setData('reference_number', e.target.value)} className={fieldCls} /></div>
                        <div><label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label><input value={txForm.data.description} onChange={(e) => txForm.setData('description', e.target.value)} className={fieldCls} /></div>
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setTxAccount(null)} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold">Cancel</button>
                            <button type="submit" disabled={txForm.processing} className="flex-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold">Record</button>
                        </div>
                    </form>
                )}

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2"><Landmark className="w-4 h-4 text-indigo-600" /><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Company Bank Accounts</h3></div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50">
                                <tr>
                                    {['Bank & Branch', 'Account Name', 'Account No', 'Current Balance', 'Actions'].map((h) => (
                                        <th key={h} className={`px-3.5 py-2.5 text-[11px] font-bold text-slate-600 uppercase ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {(accounts?.data || []).map((acc) => (
                                    <tr key={acc.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5"><div className="font-bold text-slate-900 flex items-center gap-1.5">{acc.bank_name}{acc.is_default && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px]">Default</span>}</div><div className="text-[11px] text-slate-500">{acc.branch_name || '—'}</div></td>
                                        <td className="px-3.5 py-2.5 font-medium">{acc.account_name}</td>
                                        <td className="px-3.5 py-2.5 font-mono">{acc.account_number}</td>
                                        <td className="px-3.5 py-2.5 font-black text-emerald-600">{fmt(acc.current_balance)}</td>
                                        <td className="px-3.5 py-2.5 text-right space-x-1.5 whitespace-nowrap">
                                            <Link href={route('bank-accounts.show', acc.id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100"><FileText className="w-3 h-3" />Statement</Link>
                                            <a href={route('bank-accounts.statement.pdf', acc.id)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200"><Printer className="w-3 h-3" />PDF</a>
                                            <button type="button" onClick={() => setTxAccount(acc)} className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold hover:bg-blue-100">Deposit / Withdraw</button>
                                            <button type="button" onClick={() => router.post(route('bank-accounts.toggle-status', acc.id))} className={`p-1 rounded-lg ${acc.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`} title={acc.is_active ? 'Active' : 'Inactive'}><Power className="w-3.5 h-3.5" /></button>
                                            {!acc.is_default && <button type="button" onClick={() => router.post(route('bank-accounts.default', acc.id))} className="p-1 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100" title="Set Default"><Star className="w-3.5 h-3.5" /></button>}
                                            <button type="button" onClick={() => confirm('Delete account?') && router.delete(route('bank-accounts.destroy', acc.id))} className="p-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </td>
                                    </tr>
                                ))}
                                {(accounts?.data || []).length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No bank accounts added yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100"><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Recent Bank Ledger</h3></div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Date', 'Account', 'Type', 'Amount', 'Balance After', 'Description'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(transactions?.data || []).map((tx) => (
                                    <tr key={tx.id}>
                                        <td className="px-3.5 py-2.5">{new Date(tx.transaction_date).toLocaleString()}</td>
                                        <td className="px-3.5 py-2.5 font-semibold">{tx.bank_account?.bank_name}</td>
                                        <td className="px-3.5 py-2.5"><span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${tx.type === 'deposit' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{tx.type === 'deposit' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}{tx.type}</span></td>
                                        <td className="px-3.5 py-2.5 font-bold">{fmt(tx.amount)}</td>
                                        <td className="px-3.5 py-2.5 font-bold text-slate-900">{fmt(tx.balance_after)}</td>
                                        <td className="px-3.5 py-2.5 text-slate-500">{tx.description}</td>
                                    </tr>
                                ))}
                                {(transactions?.data || []).length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No bank transactions yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
