import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { CreditCard, CheckCircle2, X, Building2 } from 'lucide-react';

const fmt = (v) => `LKR ${Number(v || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const DEFAULT_BUNDLES = [
    { id: 'pkg_1', name: 'Starter 500 SMS', credits: 500, amount: 1500 },
    { id: 'pkg_2', name: 'Growth 1,500 SMS', credits: 1500, amount: 3500 },
    { id: 'pkg_3', name: 'Pro 5,000 SMS', credits: 5000, amount: 10000 },
    { id: 'pkg_4', name: 'Enterprise 10,000 SMS', credits: 10000, amount: 18000 },
];

export default function NotificationTopUps({ topups, creditBalance = 0, packages = [], bankInstructions = '' }) {
    const { auth } = usePage().props;
    const isSaasAdmin = auth?.user?.is_saas_admin;
    const [showModal, setShowModal] = useState(false);

    const bundles = packages.length > 0 ? packages : DEFAULT_BUNDLES;

    const form = useForm({
        package_name: '',
        credits: 0,
        amount: 0,
        reference_no: '',
        notes: '',
    });

    const selectBundle = (bundle) => {
        form.setData({
            package_name: bundle.name,
            credits: bundle.credits,
            amount: bundle.amount,
            reference_no: '',
            notes: '',
        });
        setShowModal(true);
    };

    const submit = (e) => {
        e.preventDefault();
        form.post(route('notifications.top-ups.store'), {
            preserveScroll: true,
            onSuccess: () => { setShowModal(false); form.reset(); },
        });
    };

    return (
        <AuthenticatedLayout pageTitle="SMS & Notification Top-Ups" pageSubtitle="Select an SMS bundle, complete bank transfer & submit top-up request to SaaS Admin">
            <Head title="Top-Ups History" />

            <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><CreditCard className="w-5 h-5" /></div>
                        <div><p className="text-[11px] font-bold text-slate-500 uppercase">Available Credits</p><p className="text-xl font-black text-slate-900">{Number(creditBalance).toLocaleString()}</p></div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <p className="text-[11px] font-bold text-slate-500 uppercase">Total Top-Ups</p>
                        <p className="text-xl font-black text-slate-900 mt-1">{topups?.total || 0}</p>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                        <p className="text-[11px] font-bold text-slate-500 uppercase">Pending Requests</p>
                        <p className="text-xl font-black text-amber-600 mt-1">{(topups?.data || []).filter((t) => t.status === 'pending').length}</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
                    <div className="mb-3">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">SMS Bundles &amp; Top-Up Packages</h3>
                        <p className="text-[11px] text-slate-500">Choose a bundle and submit your bank transfer reference to request approval from SaaS Admin</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {bundles.map((b) => (
                            <div key={b.id || b.name} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/30 transition flex flex-col justify-between gap-3">
                                <div>
                                    <h4 className="text-xs font-black text-slate-900">{b.name}</h4>
                                    <p className="text-lg font-black text-indigo-700 mt-1">{Number(b.credits).toLocaleString()} SMS</p>
                                    <p className="text-xs font-bold text-slate-600">{fmt(b.amount)}</p>
                                </div>
                                <button type="button" onClick={() => selectBundle(b)} className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition">
                                    Request Bundle
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100"><h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">Top-Up History</h3></div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50"><tr>{['Date', 'Package', 'Credits', 'Amount', 'Reference', 'Requested By', 'Status', 'Actions'].map((h) => <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">{h}</th>)}</tr></thead>
                            <tbody className="divide-y divide-slate-100">
                                {(topups?.data || []).map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5 whitespace-nowrap">{new Date(t.created_at).toLocaleString()}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{t.package_name}</td>
                                        <td className="px-3.5 py-2.5 font-black text-blue-700">+{Number(t.credits).toLocaleString()}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{fmt(t.amount)}</td>
                                        <td className="px-3.5 py-2.5 font-mono">{t.reference_no || '—'}</td>
                                        <td className="px-3.5 py-2.5">{t.user?.name || 'System'}</td>
                                        <td className="px-3.5 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>{t.status}</span></td>
                                        <td className="px-3.5 py-2.5">
                                            {isSaasAdmin && t.status === 'pending' && (
                                                <button type="button" onClick={() => router.post(route('notifications.top-ups.approve', t.id), {}, { preserveScroll: true })} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700">
                                                    <CheckCircle2 className="w-3 h-3" /> Approve
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {(topups?.data || []).length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-400">No top-up history found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-base font-black text-slate-900">Request Bundle Top-Up</h3>
                            <button type="button" onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
                        </div>
                        <form onSubmit={submit} className="space-y-3.5">
                            <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200">
                                <p className="text-xs font-black text-indigo-900">{form.data.package_name}</p>
                                <p className="text-xs font-bold text-indigo-700 mt-0.5">{Number(form.data.credits).toLocaleString()} SMS • {fmt(form.data.amount)}</p>
                            </div>
                            {bankInstructions && (
                                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                                    <p className="font-bold text-slate-900 inline-flex items-center gap-1 mb-1"><Building2 className="w-3.5 h-3.5 text-indigo-600" /> Bank Transfer Details</p>
                                    <p className="whitespace-pre-line text-[11px]">{bankInstructions}</p>
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Bank Transfer Reference # *</label>
                                <input required value={form.data.reference_no} onChange={(e) => form.setData('reference_no', e.target.value)} placeholder="e.g. TXN-984512" className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold" />
                                {form.errors.reference_no && <p className="text-xs text-rose-600 mt-1">{form.errors.reference_no}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Notes (Optional)</label>
                                <input value={form.data.notes} onChange={(e) => form.setData('notes', e.target.value)} placeholder="Bank name / transfer time..." className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" />
                            </div>
                            <div className="pt-2 flex justify-end gap-2">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold">Cancel</button>
                                <button type="submit" disabled={form.processing} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">Submit to SaaS Admin</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
