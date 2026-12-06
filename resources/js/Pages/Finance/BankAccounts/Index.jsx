import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Landmark, Plus, ArrowDownLeft, ArrowUpRight, Star, Trash2, FileText, Printer, Power, CheckCircle2, Building2, Pencil, X } from 'lucide-react';

const fmt = (v) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 2 }).format(v || 0);

export default function BankAccountsIndex({ accounts, transactions, totalBalance }) {
    const [txAccount, setTxAccount] = useState(null);
    const txForm = useForm({ type: 'deposit', amount: '', reference_number: '', description: '' });

    const accountList = accounts?.data || [];
    const defaultAccount = accountList.find((a) => a.is_default);
    const activeCount = accountList.filter((a) => a.is_active).length;

    const submitTx = (e) => {
        e.preventDefault();
        if (!txAccount) return;
        txForm.post(route('bank-accounts.transact', txAccount.id), {
            preserveScroll: true,
            onSuccess: () => { setTxAccount(null); txForm.reset(); },
        });
    };

    const headerActions = (
        <Link href={route('bank-accounts.create')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs">
            <Plus className="w-4 h-4" /><span>Add Bank Account</span>
        </Link>
    );

    return (
        <AuthenticatedLayout pageTitle="Company Bank Accounts" pageSubtitle="Manage company bank accounts, live balances, and transaction audit trails" headerActions={headerActions}>
            <Head title="Company Bank Accounts" />

            <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Landmark className="w-5 h-5" /></div>
                        <div><p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Bank Liquidity</p><p className="text-lg font-black text-slate-900">{fmt(totalBalance)}</p></div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div>
                        <div><p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Default Receiving Account</p><p className="text-sm font-black text-slate-900 truncate max-w-[200px]">{defaultAccount?.bank_name || 'None'}</p></div>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Building2 className="w-5 h-5" /></div>
                        <div><p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Bank Accounts</p><p className="text-lg font-black text-slate-900">{activeCount}</p></div>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Configured Bank Accounts</h3>
                        <span className="text-xs text-slate-500">{accountList.length} accounts</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {accountList.map((acc) => (
                            <div key={acc.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 hover:bg-slate-50/60">
                                <div className="flex items-start gap-3.5">
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-black text-sm shrink-0">
                                        {(acc.bank_name || 'BK').slice(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <Link href={route('bank-accounts.show', acc.id)} className="text-sm font-bold text-slate-900 hover:text-blue-600">{acc.bank_name}</Link>
                                            {acc.is_default && <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800">Primary Default</span>}
                                            {!acc.is_active && <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-200 text-slate-600">Disabled</span>}
                                        </div>
                                        <p className="text-xs text-slate-600 mt-0.5">{acc.account_name} &bull; <span className="font-mono font-semibold">{acc.account_number}</span></p>
                                        {acc.branch_name && <p className="text-[11px] text-slate-400">Branch: {acc.branch_name}</p>}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between lg:justify-end gap-4 flex-wrap">
                                    <div className="text-left lg:text-right">
                                        <p className="text-[10px] font-bold text-slate-400 uppercase">Current Balance</p>
                                        <p className="text-base font-black text-slate-900">{fmt(acc.current_balance)}</p>
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                        <Link href={route('bank-accounts.show', acc.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100"><FileText className="w-3.5 h-3.5" />Statement</Link>
                                        <a href={route('bank-accounts.statement.pdf', acc.id)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200"><Printer className="w-3.5 h-3.5" />PDF</a>
                                        <button type="button" onClick={() => setTxAccount(acc)} className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-bold hover:bg-blue-100">Deposit / Withdraw</button>
                                        <Link href={route('bank-accounts.edit', acc.id)} className="p-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100" title="Edit"><Pencil className="w-3.5 h-3.5" /></Link>
                                        <button type="button" onClick={() => router.post(route('bank-accounts.toggle-status', acc.id))} className={`p-1.5 rounded-lg ${acc.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`} title={acc.is_active ? 'Active' : 'Inactive'}><Power className="w-3.5 h-3.5" /></button>
                                        {!acc.is_default && <button type="button" onClick={() => router.post(route('bank-accounts.default', acc.id))} className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100" title="Set Default"><Star className="w-3.5 h-3.5" /></button>}
                                        <button type="button" onClick={() => confirm('Delete account?') && router.delete(route('bank-accounts.destroy', acc.id))} className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 className="w-3.5 h-3.5" /></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {accountList.length === 0 && <div className="p-8 text-center text-xs text-slate-400">No bank accounts added yet.</div>}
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
                                        <td className="px-3.5 py-2.5 font-black">{fmt(tx.balance_after)}</td>
                                        <td className="px-3.5 py-2.5 text-slate-600">{tx.description}</td>
                                    </tr>
                                ))}
                                {(transactions?.data || []).length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No bank transactions recorded yet.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {txAccount && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-base font-black text-slate-900">Record Bank Transaction</h3>
                                <p className="text-xs text-slate-500">{txAccount.bank_name} ({txAccount.account_number})</p>
                            </div>
                            <button type="button" onClick={() => setTxAccount(null)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
                        </div>
                        <form onSubmit={submitTx} className="space-y-3.5">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Type</label>
                                <select value={txForm.data.type} onChange={(e) => txForm.setData('type', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold">
                                    <option value="deposit">Deposit (+)</option>
                                    <option value="withdrawal">Withdrawal (-)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Amount (LKR) *</label>
                                <input type="number" min="1" step="0.01" required value={txForm.data.amount} onChange={(e) => txForm.setData('amount', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm font-bold" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Reference #</label>
                                <input value={txForm.data.reference_number} onChange={(e) => txForm.setData('reference_number', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                                <input required value={txForm.data.description} onChange={(e) => txForm.setData('description', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" />
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setTxAccount(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold">Cancel</button>
                                <button type="submit" disabled={txForm.processing} className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">Record Entry</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
