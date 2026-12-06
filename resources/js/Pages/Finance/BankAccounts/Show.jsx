import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, ArrowDownLeft, ArrowUpRight, Printer, PlusCircle, Filter } from 'lucide-react';

const fmt = (v) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 }).format(v || 0);

export default function BankAccountShow({ bankAccount, transactions, totalDeposits, totalWithdrawals, periodLabel, filters }) {
    const [period, setPeriod] = useState(filters?.period || 'this_month');
    const [type, setType] = useState(filters?.type || '');
    const [startDate, setStartDate] = useState(filters?.start_date || '');
    const [endDate, setEndDate] = useState(filters?.end_date || '');
    const [showTx, setShowTx] = useState(false);

    const txForm = useForm({ type: 'deposit', amount: '', reference_number: '', description: '' });

    const applyFilters = (e) => {
        e.preventDefault();
        router.get(route('bank-accounts.show', bankAccount.id), { period, type, start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    const submitTx = (e) => {
        e.preventDefault();
        txForm.post(route('bank-accounts.transact', bankAccount.id), {
            preserveScroll: true,
            onSuccess: () => { setShowTx(false); txForm.reset(); },
        });
    };

    const pdfUrl = `${route('bank-accounts.statement.pdf', bankAccount.id)}?period=${encodeURIComponent(period)}&type=${encodeURIComponent(type)}&start_date=${encodeURIComponent(startDate)}&end_date=${encodeURIComponent(endDate)}`;

    const headerActions = (
        <div className="flex items-center gap-2">
            <button type="button" onClick={() => setShowTx(!showTx)} className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold">
                <PlusCircle className="w-3.5 h-3.5" /><span>Record Entry</span>
            </button>
            <a href={pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold">
                <Printer className="w-3.5 h-3.5" /><span>Statement PDF</span>
            </a>
            <Link href={route('bank-accounts.index')} className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold">
                <ArrowLeft className="w-3.5 h-3.5" /><span>All Accounts</span>
            </Link>
        </div>
    );

    return (
        <AuthenticatedLayout pageTitle={`${bankAccount.bank_name} Statement`} pageSubtitle={`${bankAccount.account_name} • ${bankAccount.account_number} • ${periodLabel}`} headerActions={headerActions}>
            <Head title={`${bankAccount.bank_name} Statement`} />
            <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5"><p className="text-[10px] font-bold text-slate-500 uppercase">Total Deposits</p><p className="text-lg font-black text-emerald-600">{fmt(totalDeposits)}</p></div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3.5"><p className="text-[10px] font-bold text-slate-500 uppercase">Total Withdrawals</p><p className="text-lg font-black text-rose-600">{fmt(totalWithdrawals)}</p></div>
                    <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-3.5"><p className="text-[10px] font-bold text-indigo-700 uppercase">Current Balance</p><p className="text-lg font-black text-indigo-900">{fmt(bankAccount.current_balance)}</p></div>
                </div>

                {showTx && (
                    <form onSubmit={submitTx} className="bg-blue-50/70 rounded-xl border border-blue-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-end">
                        <div><label className="block text-[11px] font-bold text-slate-700 mb-1">Type</label><select value={txForm.data.type} onChange={(e) => txForm.setData('type', e.target.value)} className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"><option value="deposit">Deposit (+)</option><option value="withdrawal">Withdrawal (-)</option></select></div>
                        <div><label className="block text-[11px] font-bold text-slate-700 mb-1">Amount *</label><input type="number" min="1" step="0.01" required value={txForm.data.amount} onChange={(e) => txForm.setData('amount', e.target.value)} className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs" /></div>
                        <div><label className="block text-[11px] font-bold text-slate-700 mb-1">Reference</label><input value={txForm.data.reference_number} onChange={(e) => txForm.setData('reference_number', e.target.value)} className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs" /></div>
                        <div><label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label><input value={txForm.data.description} onChange={(e) => txForm.setData('description', e.target.value)} className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs" /></div>
                        <button type="submit" disabled={txForm.processing} className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold">Record</button>
                    </form>
                )}

                <form onSubmit={applyFilters} className="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3 grid grid-cols-6 sm:grid-cols-5 gap-1.5 sm:gap-2.5 items-end">
                    <div className="col-span-3 sm:col-span-1"><label className="hidden sm:block text-[11px] font-bold text-slate-500 mb-1">Period</label><select value={period} onChange={(e) => setPeriod(e.target.value)} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs"><option value="today">Today</option><option value="yesterday">Yesterday</option><option value="this_month">This Month</option><option value="all">All Time</option><option value="custom">Custom</option></select></div>
                    <div className="col-span-3 sm:col-span-1"><label className="hidden sm:block text-[11px] font-bold text-slate-500 mb-1">Type</label><select value={type} onChange={(e) => setType(e.target.value)} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs"><option value="">All Types</option><option value="deposit">Deposits</option><option value="withdrawal">Withdrawals</option></select></div>
                    <div className="col-span-2 sm:col-span-1"><label className="hidden sm:block text-[11px] font-bold text-slate-500 mb-1">Start Date</label><input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setPeriod('custom'); }} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs" /></div>
                    <div className="col-span-3 sm:col-span-1"><label className="hidden sm:block text-[11px] font-bold text-slate-500 mb-1">End Date</label><input type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setPeriod('custom'); }} className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs" /></div>
                    <button type="submit" title="Filter Statement" className="col-span-1 px-2 sm:px-4 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5"><Filter className="w-3.5 h-3.5" /><span className="hidden sm:inline">Filter</span></button>
                </form>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Date', 'Type', 'Source', 'Ref #', 'Amount', 'Balance After', 'Description', 'User'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(transactions?.data || []).map((tx) => (
                                    <tr key={tx.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5 whitespace-nowrap">{new Date(tx.transaction_date).toLocaleString()}</td>
                                        <td className="px-3.5 py-2.5"><span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${tx.type === 'deposit' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{tx.type === 'deposit' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}{tx.type}</span></td>
                                        <td className="px-3.5 py-2.5 uppercase text-[10px] font-bold text-slate-500">{tx.source || 'manual'}</td>
                                        <td className="px-3.5 py-2.5 font-mono">{tx.reference_number || '—'}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{fmt(tx.amount)}</td>
                                        <td className="px-3.5 py-2.5 font-black">{fmt(tx.balance_after)}</td>
                                        <td className="px-3.5 py-2.5">{tx.description}</td>
                                        <td className="px-3.5 py-2.5 text-slate-500">{tx.user?.name || '—'}</td>
                                    </tr>
                                ))}
                                {(transactions?.data || []).length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">No transactions found for this period.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
