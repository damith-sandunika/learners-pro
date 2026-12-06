import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowDownLeft, ArrowUpRight, Printer } from 'lucide-react';

const fmt = (v) => new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0 }).format(v || 0);

export default function CashBookShow({ session, entries, currentCashInDrawer }) {
    const backBtn = (
        <div className="flex items-center gap-2">
            <a href={route('cash-books.pdf', session.id)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs">
                <Printer className="w-3.5 h-3.5" /><span>Print / PDF</span>
            </a>
            <Link href={route('cash-books.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold shadow-xs">
                <ArrowLeft className="w-3.5 h-3.5" /><span>Back to Cash Book</span>
            </Link>
        </div>
    );

    return (
        <AuthenticatedLayout pageTitle={`Cash Book #${session.id} Ledger`} pageSubtitle={`${session.branch?.name || ''} • ${session.user?.name || ''} (${session.status.toUpperCase()})`} headerActions={backBtn}>
            <Head title={`Cash Book #${session.id}`} />

            <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Opening</p><p className="text-sm font-black">{fmt(session.opening_cash)}</p></div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Cash In</p><p className="text-sm font-black text-emerald-600">{fmt(session.total_cash_in)}</p></div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Card</p><p className="text-sm font-black text-blue-600">{fmt(session.total_card_collected)}</p></div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Bank</p><p className="text-sm font-black text-violet-600">{fmt(session.total_bank_collected)}</p></div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3"><p className="text-[10px] font-bold text-slate-500 uppercase">Cash Out</p><p className="text-sm font-black text-rose-600">{fmt(session.total_cash_out)}</p></div>
                    <div className="bg-indigo-50 rounded-xl border border-indigo-200 p-3"><p className="text-[10px] font-bold text-indigo-700 uppercase">Drawer Balance</p><p className="text-sm font-black text-indigo-900">{fmt(currentCashInDrawer)}</p></div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Real-Time Ledger Entries</h3>
                        <span className="text-[11px] text-slate-400 font-bold">15 per page</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Date & Time', 'Type', 'Ref #', 'Amount', 'Running Balance', 'Description', 'User'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(entries?.data || []).map((e) => (
                                    <tr key={e.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5">{new Date(e.created_at).toLocaleString()}</td>
                                        <td className="px-3.5 py-2.5"><span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${e.direction === 'in' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{e.direction === 'in' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}{e.type}</span></td>
                                        <td className="px-3.5 py-2.5 font-mono">{e.reference_no || '—'}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{fmt(e.amount)}</td>
                                        <td className="px-3.5 py-2.5 font-black text-slate-900">{fmt(e.running_balance)}</td>
                                        <td className="px-3.5 py-2.5">{e.description}</td>
                                        <td className="px-3.5 py-2.5 text-slate-500">{e.user?.name || '—'}</td>
                                    </tr>
                                ))}
                                {(entries?.data || []).length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No entries recorded in this session.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
