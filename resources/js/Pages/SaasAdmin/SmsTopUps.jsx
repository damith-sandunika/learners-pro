import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { CheckCircle2, CreditCard, Package, Plus, Power, X } from 'lucide-react';

const fmt = (v) => `LKR ${Number(v || 0).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function SaasAdminSmsTopUps({ packages = [], topups, tenants = [], creditBalance = 0 }) {
    const [showPkgModal, setShowPkgModal] = useState(false);
    const [showManualModal, setShowManualModal] = useState(false);
    const pkgForm = useForm({ name: '', credits: 1000, amount: 2500 });
    const manualForm = useForm({ tenant_id: tenants?.[0]?.id || '', credits: 500, amount: 0, notes: '' });

    const submitManual = (e) => {
        e.preventDefault();
        manualForm.post(route('saas-admin.sms-topups.manual'), {
            preserveScroll: true,
            onSuccess: () => { setShowManualModal(false); manualForm.reset('credits', 'amount', 'notes'); },
        });
    };

    const submitPackage = (e) => {
        e.preventDefault();
        pkgForm.post(route('saas-admin.sms-packages.store'), {
            preserveScroll: true,
            onSuccess: () => { setShowPkgModal(false); pkgForm.reset(); },
        });
    };

    return (
        <AuthenticatedLayout
            pageTitle="SMS Bundles & Top-Up Requests"
            pageSubtitle="Create SMS packages and approve tenant top-up requests"
            headerActions={
                <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => setShowManualModal(true)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs">
                        <Plus className="w-4 h-4" /> Manual Add Credits
                    </button>
                    <button type="button" onClick={() => setShowPkgModal(true)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs">
                        <Plus className="w-4 h-4" /> New SMS Package
                    </button>
                </div>
            }
        >
            <Head title="SMS & Top-Ups — SaaS Admin" />

            <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Package className="w-4 h-4 text-indigo-600" />
                            <h3 className="text-sm font-black text-slate-900">SMS Bundle Packages</h3>
                        </div>
                        <span className="text-xs font-bold text-slate-500">System Credits: {Number(creditBalance).toLocaleString()}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {packages.map((p) => (
                            <div key={p.id} className={`p-4 rounded-xl border ${p.is_active ? 'bg-slate-50/70 border-slate-200' : 'bg-slate-100 border-slate-200 opacity-60'}`}>
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <h4 className="text-xs font-black text-slate-900">{p.name}</h4>
                                        <p className="text-lg font-black text-indigo-700 mt-1">{Number(p.credits).toLocaleString()} SMS</p>
                                        <p className="text-xs font-bold text-slate-600">{fmt(p.amount)}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => router.post(route('saas-admin.sms-packages.toggle', p.id), {}, { preserveScroll: true })}
                                        className={`p-1.5 rounded-lg ${p.is_active ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}
                                        title={p.is_active ? 'Disable' : 'Enable'}
                                    >
                                        <Power className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        <h3 className="text-sm font-black text-slate-900">Top-Up Requests</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Date</th>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Package</th>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Credits</th>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Amount</th>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Requested By</th>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Status</th>
                                    <th className="px-4 py-3 text-right font-bold text-slate-500 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {(topups?.data || []).map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50/70">
                                        <td className="px-4 py-3 whitespace-nowrap">{new Date(t.created_at).toLocaleString()}</td>
                                        <td className="px-4 py-3 font-bold text-slate-900">{t.package_name}</td>
                                        <td className="px-4 py-3 font-black text-indigo-700">+{Number(t.credits).toLocaleString()}</td>
                                        <td className="px-4 py-3 font-bold">{fmt(t.amount)}</td>
                                        <td className="px-4 py-3">{t.user?.name || 'System'}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                                                {t.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {t.status === 'pending' && (
                                                <button type="button" onClick={() => router.post(route('saas-admin.topups.approve', t.id), {}, { preserveScroll: true })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                                                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {(topups?.data || []).length === 0 && (
                                    <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">No top-up requests yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {showPkgModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-black text-slate-900">Create SMS Package</h3>
                            <button type="button" onClick={() => setShowPkgModal(false)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
                        </div>
                        <form onSubmit={submitPackage} className="space-y-3.5">
                            <div><label className="block text-xs font-bold text-slate-700 mb-1">Package Name *</label><input required value={pkgForm.data.name} onChange={(e) => pkgForm.setData('name', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold" /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className="block text-xs font-bold text-slate-700 mb-1">SMS Credits *</label><input type="number" min="1" required value={pkgForm.data.credits} onChange={(e) => pkgForm.setData('credits', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold" /></div>
                                <div><label className="block text-xs font-bold text-slate-700 mb-1">Price (LKR) *</label><input type="number" min="0" step="0.01" required value={pkgForm.data.amount} onChange={(e) => pkgForm.setData('amount', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold" /></div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowPkgModal(false)} className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold">Cancel</button>
                                <button type="submit" disabled={pkgForm.processing} className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">Save Package</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showManualModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-base font-black text-slate-900">Manual Add SMS Credits</h3>
                            <button type="button" onClick={() => setShowManualModal(false)} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
                        </div>
                        <form onSubmit={submitManual} className="space-y-3.5">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Select Company *</label>
                                <select required value={manualForm.data.tenant_id} onChange={(e) => manualForm.setData('tenant_id', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold">
                                    <option value="">Select Company</option>
                                    {tenants.map((t) => (
                                        <option key={t.id} value={t.id}>{t.company} (Bal: {t.sms_balance || 0})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div><label className="block text-xs font-bold text-slate-700 mb-1">SMS Credits *</label><input type="number" min="1" required value={manualForm.data.credits} onChange={(e) => manualForm.setData('credits', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold" /></div>
                                <div><label className="block text-xs font-bold text-slate-700 mb-1">Amount (LKR)</label><input type="number" min="0" step="0.01" value={manualForm.data.amount} onChange={(e) => manualForm.setData('amount', e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold" /></div>
                            </div>
                            <div><label className="block text-xs font-bold text-slate-700 mb-1">Notes</label><input value={manualForm.data.notes} onChange={(e) => manualForm.setData('notes', e.target.value)} placeholder="Manual top-up note..." className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs" /></div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowManualModal(false)} className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold">Cancel</button>
                                <button type="submit" disabled={manualForm.processing} className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">Add Credits</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
