import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { Save, Settings } from 'lucide-react';

export default function SaasAdminSettings({ saasSettings = {} }) {
    const { data, setData, post, processing, errors } = useForm({
        platform_name: saasSettings.platform_name || 'Learners Pro Cloud',
        support_email: saasSettings.support_email || '',
        support_phone: saasSettings.support_phone || '',
        default_trial_days: saasSettings.default_trial_days || 14,
        default_sms_rate: saasSettings.default_sms_rate || 2.50,
        topup_bank_instructions: saasSettings.topup_bank_instructions || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('saas-admin.settings.update'), { preserveScroll: true });
    };

    const inputCls = 'w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500';

    return (
        <AuthenticatedLayout pageTitle="SaaS Platform Settings" pageSubtitle="Configure central cloud defaults, support contact & SMS billing settings">
            <Head title="SaaS Settings" />

            <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Settings className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900">SaaS Configuration</h3>
                        <p className="text-xs text-slate-500">Global defaults applied to newly provisioned companies</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Platform Name *</label>
                            <input required value={data.platform_name} onChange={(e) => setData('platform_name', e.target.value)} className={inputCls} />
                            {errors.platform_name && <p className="text-xs text-rose-600 mt-1">{errors.platform_name}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Support Email</label>
                            <input type="email" value={data.support_email} onChange={(e) => setData('support_email', e.target.value)} className={inputCls} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Support Phone</label>
                            <input value={data.support_phone} onChange={(e) => setData('support_phone', e.target.value)} className={inputCls} />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Default Trial Days *</label>
                                <input type="number" min="0" required value={data.default_trial_days} onChange={(e) => setData('default_trial_days', e.target.value)} className={inputCls} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">Default SMS Rate (LKR) *</label>
                                <input type="number" step="0.01" min="0" required value={data.default_sms_rate} onChange={(e) => setData('default_sms_rate', e.target.value)} className={inputCls} />
                            </div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Bank Deposit Instructions for SMS Top-Ups</label>
                        <textarea rows={3} value={data.topup_bank_instructions} onChange={(e) => setData('topup_bank_instructions', e.target.value)} className={`${inputCls} resize-none`} placeholder="Bank Name, Account Number, Branch..." />
                    </div>
                    <div className="flex justify-end pt-3 border-t border-slate-100">
                        <button type="submit" disabled={processing} className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs disabled:opacity-50">
                            <Save className="w-4 h-4" /> {processing ? 'Saving...' : 'Save SaaS Settings'}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
