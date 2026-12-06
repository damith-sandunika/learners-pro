import { Head, Link } from '@inertiajs/react';
import { Printer, ArrowLeft } from 'lucide-react';

const fmt = (v) => `LKR ${Number(v || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function CashBookPdf({ session, entries, currentCash, companyName }) {
    const carryForward = session.status === 'closed' ? session.carried_forward_cash : currentCash;

    return (
        <div className="min-h-screen bg-slate-100 print:bg-white p-4 sm:p-8 print:p-0 text-slate-900">
            <Head title={`Daily Cash Book #${session.id} - PDF`} />
            <div className="max-w-4xl mx-auto mb-4 flex items-center justify-between print:hidden">
                <Link href={route('cash-books.show', session.id)} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Ledger
                </Link>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs">
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
            </div>

            <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-xl shadow-xs print:shadow-none print:p-2">
                <div className="flex justify-between items-start border-b-2 border-blue-600 pb-3 mb-4">
                    <div>
                        <h1 className="text-lg font-black text-blue-950 uppercase tracking-wide">{companyName} - Daily Staff Cash Book</h1>
                        <p className="text-xs text-slate-500 font-semibold mt-0.5">Branch: <span className="text-slate-900 font-bold">{session.branch?.name || 'Main'}</span></p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase ${session.status === 'open' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                        Status: {session.status}
                    </span>
                </div>

                <div className="grid grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4 text-xs">
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">Session ID</span><span className="font-bold">#{session.id}</span></div>
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">Staff Member</span><span className="font-bold">{session.user?.name} ({session.user?.role})</span></div>
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">Started At</span><span className="font-bold">{session.opened_at ? new Date(session.opened_at).toLocaleString() : '—'}</span></div>
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">Settlement Mode</span><span className="font-bold">{Number(session.deposited_to_bank) > 0 ? 'Bank Deposit' : 'Hand-in Cash'}</span></div>
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">Closed By</span><span className="font-bold">{session.closed_by?.name || (session.status === 'closed' ? 'System' : 'In Progress')}</span></div>
                    <div><span className="block text-[10px] font-bold text-slate-400 uppercase">Closed At</span><span className="font-bold">{session.closed_at ? new Date(session.closed_at).toLocaleString() : 'Active (Open)'}</span></div>
                </div>

                <table className="w-full border-collapse border border-slate-300 text-[11px] mb-5">
                    <thead>
                        <tr className="bg-slate-100 text-slate-600 uppercase text-[9.5px] font-extrabold">
                            {['Opening Cash', 'Cash In', 'Card POS', 'Bank Transfers', 'Total Cash Out', 'Bank Deposited', 'Carry Forward'].map((h) => (
                                <th key={h} className="border border-slate-300 px-2 py-1.5 text-right">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="font-black text-right">
                            <td className="border border-slate-300 px-2 py-2">{fmt(session.opening_cash)}</td>
                            <td className="border border-slate-300 px-2 py-2 text-sky-700">{fmt(session.total_cash_in)}</td>
                            <td className="border border-slate-300 px-2 py-2">{fmt(session.total_card_collected)}</td>
                            <td className="border border-slate-300 px-2 py-2">{fmt(session.total_bank_collected)}</td>
                            <td className="border border-slate-300 px-2 py-2 text-rose-600">{fmt(session.total_cash_out)}</td>
                            <td className="border border-slate-300 px-2 py-2">{fmt(session.deposited_to_bank)}</td>
                            <td className="border border-slate-300 px-2 py-2 text-emerald-700">{fmt(carryForward)}</td>
                        </tr>
                    </tbody>
                </table>

                <h3 className="text-[11px] font-extrabold text-slate-800 uppercase mb-2">Detailed Transactions & Cash Ledger</h3>
                <table className="w-full border-collapse border border-slate-200 text-[10.5px] mb-10">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 uppercase text-[9px] font-extrabold">
                            <th className="border border-slate-200 px-2 py-1.5 text-left">Time</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-left">Ref</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-left">Description</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-center">Method</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-right">In (+)</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-right">Out (-)</th>
                            <th className="border border-slate-200 px-2 py-1.5 text-right">Drawer Cash</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(entries || []).map((e) => {
                            const isOut = e.direction === 'out' || Number(e.amount) < 0;
                            return (
                                <tr key={e.id}>
                                    <td className="border border-slate-200 px-2 py-1.5">{new Date(e.created_at).toLocaleTimeString()}</td>
                                    <td className="border border-slate-200 px-2 py-1.5 font-mono">{e.reference_no || '—'}</td>
                                    <td className="border border-slate-200 px-2 py-1.5">{e.description}</td>
                                    <td className="border border-slate-200 px-2 py-1.5 text-center uppercase">{e.type}</td>
                                    <td className="border border-slate-200 px-2 py-1.5 text-right font-bold text-emerald-600">{!isOut ? Number(Math.abs(e.amount)).toFixed(2) : '—'}</td>
                                    <td className="border border-slate-200 px-2 py-1.5 text-right font-bold text-rose-600">{isOut ? Number(Math.abs(e.amount)).toFixed(2) : '—'}</td>
                                    <td className="border border-slate-200 px-2 py-1.5 text-right font-black">{Number(e.running_balance).toFixed(2)}</td>
                                </tr>
                            );
                        })}
                        {(entries || []).length === 0 && <tr><td colSpan={7} className="border border-slate-200 px-3 py-4 text-center text-slate-400">No ledger entries recorded.</td></tr>}
                    </tbody>
                </table>

                <div className="grid grid-cols-2 gap-12 pt-8 text-center text-[10px] font-bold text-slate-600">
                    <div className="border-t border-slate-400 pt-1.5 w-48">Staff Signature ({session.user?.name})</div>
                    <div className="border-t border-slate-400 pt-1.5 w-48 ml-auto">Verified By (Manager / Owner)</div>
                </div>
            </div>
        </div>
    );
}
