import { Head, Link } from '@inertiajs/react';
import { Printer, ArrowLeft } from 'lucide-react';

const fmt = (v) => `LKR ${Number(v || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BankStatementPdf({ bankAccount, transactions, periodLabel, totalDeposits, totalWithdrawals, companyName }) {
    return (
        <div className="min-h-screen bg-slate-100 print:bg-white p-4 sm:p-8 print:p-0 text-slate-900">
            <Head title={`${bankAccount.bank_name} Statement - PDF`} />
            <div className="max-w-4xl mx-auto mb-4 flex items-center justify-between print:hidden">
                <Link href={route('bank-accounts.show', bankAccount.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Statement
                </Link>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs">
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
            </div>

            <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-xs print:shadow-none print:p-2">
                <div className="flex justify-between items-start border-b-2 border-indigo-600 pb-3 mb-4">
                    <div>
                        <h1 className="text-lg font-black text-indigo-950 uppercase">{companyName} - Bank Account Statement</h1>
                        <p className="text-xs text-slate-500 font-semibold mt-0.5">{bankAccount.bank_name} &bull; {bankAccount.account_name} ({bankAccount.account_number})</p>
                    </div>
                    <div className="text-right text-xs">
                        <div className="font-extrabold text-indigo-600">{periodLabel}</div>
                        <div className="text-[10px] text-slate-400">Generated {new Date().toLocaleString()}</div>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4 text-xs">
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">Branch</span><span className="font-bold">{bankAccount.branch_name || '—'}</span></div>
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">SWIFT Code</span><span className="font-bold">{bankAccount.swift_code || '—'}</span></div>
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">Status</span><span className="font-bold">{bankAccount.is_active ? 'Active' : 'Inactive'} {bankAccount.is_default ? '(Primary)' : ''}</span></div>
                </div>

                <table className="w-full border-collapse border border-slate-300 text-xs mb-5">
                    <thead>
                        <tr className="bg-slate-100 text-slate-600 uppercase text-[10px] font-extrabold">
                            <th className="border border-slate-300 px-3 py-1.5 text-right">Total Deposits</th>
                            <th className="border border-slate-300 px-3 py-1.5 text-right">Total Withdrawals</th>
                            <th className="border border-slate-300 px-3 py-1.5 text-right">Current Balance</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="font-black text-right">
                            <td className="border border-slate-300 px-3 py-2 text-emerald-600">{fmt(totalDeposits)}</td>
                            <td className="border border-slate-300 px-3 py-2 text-rose-600">{fmt(totalWithdrawals)}</td>
                            <td className="border border-slate-300 px-3 py-2 text-indigo-900">{fmt(bankAccount.current_balance)}</td>
                        </tr>
                    </tbody>
                </table>

                <table className="w-full border-collapse border border-slate-200 text-[10.5px]">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 uppercase text-[9px] font-extrabold">
                            <th className="border border-slate-200 px-2 py-1.5 text-left">Date & Time</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-left">Source</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-left">Ref #</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-left">Description</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-right">Deposit (+)</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-right">Withdrawal (-)</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-right">Balance After</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(transactions || []).map((tx) => (
                            <tr key={tx.id}>
                                <td className="border border-slate-200 px-2 py-1.5">{new Date(tx.transaction_date).toLocaleString()}</td>
                                <td className="border border-slate-200 px-2 py-1.5 uppercase">{(tx.source || 'manual').replace('_', ' ')}</td>
                                <td className="border border-slate-200 px-2 py-1.5 font-mono">{tx.reference_number || '—'}</td>
                                <td className="border border-slate-200 px-2 py-1.5">{tx.description}</td>
                                <td className="border border-slate-200 px-2 py-1.5 text-right font-bold text-emerald-600">{tx.type === 'deposit' ? Number(tx.amount).toFixed(2) : '—'}</td>
                                <td className="border border-slate-200 px-2 py-1.5 text-right font-bold text-rose-600">{tx.type === 'withdrawal' ? Number(tx.amount).toFixed(2) : '—'}</td>
                                <td className="border border-slate-200 px-2 py-1.5 text-right font-black">{Number(tx.balance_after).toFixed(2)}</td>
                            </tr>
                        ))}
                        {(transactions || []).length === 0 && <tr><td colSpan={7} className="border border-slate-200 px-3 py-4 text-center text-slate-400">No transactions found for this period.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
