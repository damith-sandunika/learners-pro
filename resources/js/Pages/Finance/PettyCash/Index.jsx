import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Building2, Plus, Receipt, Wallet, X } from 'lucide-react';

const fmt = (v) => `LKR ${Number(v || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function PettyCashIndex({
    tab = 'expenses',
    branches = [],
    currentBranch = null,
    selectedBranchId = null,
    selectedMonth = '',
    topups,
    pettyExpenses,
    bankAccounts = [],
}) {
    const user = usePage()?.props?.auth?.user || null;
    const isOwner = Boolean(user?.is_owner || user?.is_saas_admin || user?.role === 'owner' || user?.role === 'saas_admin');

    const [activeTab, setActiveTab] = useState(tab);
    const [branchId, setBranchId] = useState(selectedBranchId || '');
    const [month, setMonth] = useState(selectedMonth || '');
    const [showTopUpModal, setShowTopUpModal] = useState(false);

    const topUpForm = useForm({
        branch_id: currentBranch?.id || branches?.[0]?.id || '',
        bank_account_id: bankAccounts?.find((b) => b.is_default)?.id || bankAccounts?.[0]?.id || '',
        amount: '',
        notes: '',
    });

    const switchTab = (nextTab) => {
        setActiveTab(nextTab);
        router.get(route('petty-cash.index'), {
            tab: nextTab,
            branch_id: branchId || undefined,
            month: month || undefined,
        }, { preserveState: true, replace: true });
    };

    const applyFilter = (e) => {
        e.preventDefault();
        router.get(route('petty-cash.index'), {
            tab: activeTab,
            branch_id: branchId || undefined,
            month: month || undefined,
        }, { preserveState: true, replace: true });
    };

    const handleTopUpSubmit = (e) => {
        e.preventDefault();
        topUpForm.post(route('petty-cash.top-up'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowTopUpModal(false);
                topUpForm.reset('amount', 'notes');
            },
        });
    };

    const headerActions = (
        <div className="flex flex-wrap items-center gap-2">
            {isOwner && (
                <button
                    type="button"
                    onClick={() => setShowTopUpModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
                >
                    <Plus className="w-3.5 h-3.5" /> Top-up Cash
                </button>
            )}
            <Link
                href={route('expenses.index')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
                <Receipt className="w-3.5 h-3.5" /> Record Expense
            </Link>
        </div>
    );

    const topupRows = topups?.data || [];
    const expenseRows = pettyExpenses?.data || [];
    const totalTopupsAmount = topupRows.reduce((acc, r) => acc + Number(r.new_values?.amount || 0), 0);
    const totalExpensesAmount = expenseRows.reduce((acc, r) => acc + Number(r.new_values?.amount || 0), 0);

    return (
        <AuthenticatedLayout
            pageTitle={activeTab === 'topups' ? 'Petty Cash Top-ups & Logs' : 'Petty Cash Expenses'}
            pageSubtitle={activeTab === 'topups' ? 'Log and track petty cash top-up records' : 'Log and track petty cash expenditures'}
            headerActions={headerActions}
        >
            <Head title="Petty Cash" />

            <div className="space-y-5">
                {currentBranch ? (
                    <div className="flex justify-center">
                        <div className="inline-flex items-center gap-4 px-6 py-3.5 bg-white border border-slate-200 rounded-2xl shadow-xs">
                            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shrink-0">
                                <Wallet className="w-6 h-6" />
                            </div>
                            <div>
                                <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 block">
                                    {currentBranch.name} &bull; Petty Cash Balance
                                </span>
                                <span className="text-2xl font-black text-slate-900">
                                    {fmt(currentBranch.balance)}
                                </span>
                            </div>
                        </div>
                    </div>
                ) : (
                    isOwner && (
                        <div className="flex justify-center">
                            <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-bold">
                                <Building2 className="w-4 h-4 text-amber-600" />
                                <span>All Branches View &mdash; Filter by branch below</span>
                            </div>
                        </div>
                    )
                )}

                <div className="flex items-center gap-2 border-b border-slate-200">
                    <button
                        type="button"
                        onClick={() => switchTab('expenses')}
                        className={`px-4 py-2.5 text-xs font-extrabold border-b-2 transition ${
                            activeTab === 'expenses'
                                ? 'border-blue-600 text-blue-700'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Petty Cash Expenses
                    </button>
                    <button
                        type="button"
                        onClick={() => switchTab('topups')}
                        className={`px-4 py-2.5 text-xs font-extrabold border-b-2 transition ${
                            activeTab === 'topups'
                                ? 'border-emerald-600 text-emerald-700'
                                : 'border-transparent text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        Petty Cash Top-ups &amp; Logs
                    </button>
                </div>

                <form onSubmit={applyFilter} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-end gap-3">
                    {isOwner && branches.length > 0 && (
                        <div className="flex-1 min-w-[180px]">
                            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Branch</label>
                            <select
                                value={branchId}
                                onChange={(e) => setBranchId(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                            >
                                <option value="">All Branches</option>
                                {branches.map((b) => (
                                    <option key={b.id} value={b.id}>{b.name} ({fmt(b.balance)})</option>
                                ))}
                            </select>
                        </div>
                    )}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Month</label>
                        <input
                            type="month"
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
                        {activeTab === 'topups' ? (
                            <span>Total Top-ups: <strong className="text-emerald-600">{fmt(totalTopupsAmount)}</strong></span>
                        ) : (
                            <span>Total Expenses: <strong className="text-rose-600">{fmt(totalExpensesAmount)}</strong></span>
                        )}
                    </div>
                    <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold">
                        Filter
                    </button>
                </form>

                {activeTab === 'topups' ? (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Petty Cash Top-up Logs</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-xs">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Date &amp; Time</th>
                                        {isOwner && !selectedBranchId && <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Branch</th>}
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Reference Note &amp; Funding</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Added By</th>
                                        <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {topupRows.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50/70">
                                            <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(item.created_at).toLocaleString()}</td>
                                            {isOwner && !selectedBranchId && <td className="px-4 py-3 font-semibold text-slate-800">{item.branch?.name || '—'}</td>}
                                            <td className="px-4 py-3 font-semibold text-slate-800">
                                                <div>{item.reason || item.reference_no}</div>
                                                {item.new_values?.bank_name && (
                                                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                        Bank: {item.new_values.bank_name}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600">{item.user?.name || 'System'}</td>
                                            <td className="px-4 py-3 text-right font-extrabold text-emerald-600 whitespace-nowrap">
                                                + {fmt(item.new_values?.amount)}
                                            </td>
                                        </tr>
                                    ))}
                                    {topupRows.length === 0 && (
                                        <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">No petty cash top-up logs found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Petty Cash Expense Logs</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-xs">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Date &amp; Time</th>
                                        {isOwner && !selectedBranchId && <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Branch</th>}
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Ref #</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Description</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase">Recorded By</th>
                                        <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {expenseRows.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50/70">
                                            <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{new Date(item.created_at).toLocaleString()}</td>
                                            {isOwner && !selectedBranchId && <td className="px-4 py-3 font-semibold text-slate-800">{item.branch?.name || '—'}</td>}
                                            <td className="px-4 py-3 font-mono font-bold text-slate-700">{item.reference_no || '—'}</td>
                                            <td className="px-4 py-3 text-slate-800">{item.reason || '—'}</td>
                                            <td className="px-4 py-3 text-slate-600">{item.user?.name || 'System'}</td>
                                            <td className="px-4 py-3 text-right font-extrabold text-rose-600 whitespace-nowrap">
                                                - {fmt(item.new_values?.amount)}
                                            </td>
                                        </tr>
                                    ))}
                                    {expenseRows.length === 0 && (
                                        <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">No petty cash expenses recorded yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {showTopUpModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-extrabold">Top-up Petty Cash</h3>
                                <p className="text-xs text-emerald-100">Fund petty cash from a Company Bank Account</p>
                            </div>
                            <button type="button" onClick={() => setShowTopUpModal(false)} className="p-1.5 rounded-lg hover:bg-white/15">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleTopUpSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Target Branch *</label>
                                <select
                                    required
                                    value={topUpForm.data.branch_id}
                                    onChange={(e) => topUpForm.setData('branch_id', e.target.value)}
                                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
                                >
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>{b.name} ({fmt(b.balance)})</option>
                                    ))}
                                </select>
                            </div>
                            {bankAccounts.length > 0 && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Funding Bank Account (Optional)</label>
                                    <select
                                        value={topUpForm.data.bank_account_id}
                                        onChange={(e) => topUpForm.setData('bank_account_id', e.target.value)}
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                                    >
                                        <option value="">Direct Owner Cash Top-up (No Bank Deduction)</option>
                                        {bankAccounts.map((acc) => (
                                            <option key={acc.id} value={acc.id}>
                                                {acc.bank_name} ({acc.account_number}) — {fmt(acc.current_balance)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Top-up Amount (LKR) *</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    required
                                    value={topUpForm.data.amount}
                                    onChange={(e) => topUpForm.setData('amount', e.target.value)}
                                    placeholder="e.g. 5000"
                                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Reference Note *</label>
                                <input
                                    type="text"
                                    required
                                    value={topUpForm.data.notes}
                                    onChange={(e) => topUpForm.setData('notes', e.target.value)}
                                    placeholder="e.g. Weekly Branch Float"
                                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button type="button" onClick={() => setShowTopUpModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
                                    Cancel
                                </button>
                                <button type="submit" disabled={topUpForm.processing} className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50">
                                    {topUpForm.processing ? 'Adding...' : 'Confirm Top-up'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
