import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { Building2, Save, MapPin, Phone, Mail } from 'lucide-react';

export default function BranchSettings({ branch, branches }) {
    const { data, setData, post, processing, errors } = useForm({
        branch_id: branch.id,
        name: branch.name || '',
        address: branch.address || '',
        phone: branch.phone || '',
        email: branch.email || '',
        map_url: branch.map_url || '',
        latitude: branch.latitude || '',
        longitude: branch.longitude || '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('branch-settings.update'), { preserveScroll: true });
    };

    const fieldCls = 'w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-500 outline-none';

    return (
        <AuthenticatedLayout pageTitle="Branch Settings" pageSubtitle={`Manage details & contact information for ${branch.name}`}>
            <Head title="Branch Settings" />

            <div className="max-w-3xl space-y-4">
                {branches && branches.length > 1 && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                        <span className="text-xs font-bold text-slate-700">Select Branch:</span>
                        <select
                            value={branch.id}
                            onChange={(e) => router.get(route('branch-settings.index'), { branch_id: e.target.value })}
                            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                        >
                            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                )}

                <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Building2 className="w-5 h-5" /></div>
                        <div>
                            <h3 className="text-sm font-black text-slate-900">Branch Profile &amp; Contact Details</h3>
                            <p className="text-[11px] text-slate-500">These details appear on your branch receipts and student schedules.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Branch Name *</label>
                            <input required value={data.name} onChange={(e) => setData('name', e.target.value)} className={fieldCls} />
                            {errors.name && <p className="text-[11px] text-rose-600 mt-1">{errors.name}</p>}
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1"><Phone className="w-3 h-3 inline mr-1" />Phone Number</label>
                            <input value={data.phone} onChange={(e) => setData('phone', e.target.value)} className={fieldCls} placeholder="e.g. 091 223 4455" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1"><Mail className="w-3 h-3 inline mr-1" />Branch Email</label>
                            <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className={fieldCls} placeholder="branch@example.com" />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1"><MapPin className="w-3 h-3 inline mr-1" />Google Map URL</label>
                            <input value={data.map_url} onChange={(e) => setData('map_url', e.target.value)} className={fieldCls} placeholder="https://maps.google.com/..." />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Branch Address</label>
                            <textarea rows={2} value={data.address} onChange={(e) => setData('address', e.target.value)} className={fieldCls} placeholder="Full street address..." />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Latitude</label>
                            <input type="number" step="any" value={data.latitude} onChange={(e) => setData('latitude', e.target.value)} className={fieldCls} />
                        </div>
                        <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Longitude</label>
                            <input type="number" step="any" value={data.longitude} onChange={(e) => setData('longitude', e.target.value)} className={fieldCls} />
                        </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex justify-end">
                        <button type="submit" disabled={processing} className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs">
                            <Save className="w-4 h-4" /> Save Branch Settings
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
