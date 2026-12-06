import { useRef, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Save, Upload, X, Building2, Phone, Mail, Clock, MapPin } from 'lucide-react';
import { toast } from 'react-toastify';

export default function SettingsIndex({ settings }) {
    const { data, setData, post, processing, errors } = useForm({
        branch_name: settings.branch_name || '',
        phone: settings.phone || '',
        email: settings.email || '',
        address: settings.address || '',
        branch_auto_close_time: settings.branch_auto_close_time || '',
        branch_logo: null,
    });

    const [logoPreview, setLogoPreview] = useState(settings.branch_logo || null);
    const fileInputRef = useRef(null);

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('branch_logo', file);
            const reader = new FileReader();
            reader.onloadend = () => setLogoPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const clearLogo = () => {
        setData('branch_logo', null);
        setLogoPreview(settings.branch_logo || null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('settings.update'), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => toast.success('Company settings updated successfully!'),
        });
    };

    const fieldCls = 'w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-500 outline-none transition-colors';
    const labelCls = 'block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5';

    return (
        <AuthenticatedLayout pageTitle="General Settings" pageSubtitle="Configure company profile, contact details, auto-close time & branding logo">
            <Head title="General Settings" />

            <form onSubmit={submit} className="max-w-4xl space-y-5">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><Building2 className="w-5 h-5" /></div>
                        <div>
                            <h3 className="text-sm font-black text-slate-900">Company Identity &amp; Contact Info</h3>
                            <p className="text-[11px] text-slate-500">Used across receipts, PDF statements, and tenant branding.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className={labelCls}>Company / Primary Name</label>
                            <input type="text" value={data.branch_name} onChange={(e) => setData('branch_name', e.target.value)} className={fieldCls} placeholder="e.g. Saman Learners" />
                            {errors.branch_name && <p className="text-[11px] text-rose-600 mt-1">{errors.branch_name}</p>}
                        </div>
                        <div>
                            <label className={labelCls}><Phone className="w-3 h-3 inline mr-1" />Phone Number</label>
                            <input type="text" value={data.phone} onChange={(e) => setData('phone', e.target.value)} className={fieldCls} placeholder="+94 77 123 4567" />
                            {errors.phone && <p className="text-[11px] text-rose-600 mt-1">{errors.phone}</p>}
                        </div>
                        <div>
                            <label className={labelCls}><Mail className="w-3 h-3 inline mr-1" />Email Address</label>
                            <input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className={fieldCls} placeholder="info@example.com" />
                            {errors.email && <p className="text-[11px] text-rose-600 mt-1">{errors.email}</p>}
                        </div>
                        <div>
                            <label className={labelCls}><Clock className="w-3 h-3 inline mr-1" />Branch Auto Close Time</label>
                            <input type="time" value={data.branch_auto_close_time} onChange={(e) => setData('branch_auto_close_time', e.target.value)} className={fieldCls} />
                            <p className="mt-1 text-[11px] text-slate-400">Open branches &amp; cash books auto-close at this time daily and carry forward cash.</p>
                        </div>
                        <div className="md:col-span-2">
                            <label className={labelCls}><MapPin className="w-3 h-3 inline mr-1" />Address</label>
                            <textarea rows={2} value={data.address} onChange={(e) => setData('address', e.target.value)} className={fieldCls} placeholder="No 123, Main Road" />
                            {errors.address && <p className="text-[11px] text-rose-600 mt-1">{errors.address}</p>}
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2.5">Company Logo</h3>
                    <div className="flex flex-wrap items-center gap-4">
                        {logoPreview ? (
                            <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
                                <img src={logoPreview} alt="Logo" className="object-contain w-full h-full p-1.5" />
                            </div>
                        ) : (
                            <div className="w-20 h-20 rounded-2xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-[11px] font-semibold text-slate-400">No Logo</div>
                        )}
                        <p className="text-xs text-slate-500">Company logo and file uploads are managed centrally by SaaS Admin.</p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                        <button type="submit" disabled={processing} className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs">
                            <Save className="w-4 h-4" /> Save Settings
                        </button>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
