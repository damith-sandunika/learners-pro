import { useEffect, useRef, useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { Building2, Globe, Database, ShieldCheck, Bell, MessageSquare, ArrowLeft, Rocket, ImagePlus } from 'lucide-react';
import ProvisioningProgressModal from './Partials/ProvisioningProgressModal';

const slugify = (val) =>
    (val || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

const INITIAL_FORM = {
    company: '', subdomain: '', custom_domain: '', phone: '', address: '', logo: null,
    owner_name: '', owner_email: '', owner_password: '', owner_password_confirmation: '',
    notification_enabled: true, sms_enabled: false, sms_balance: 0,
};

export default function Create({ centralDomain, appScheme, appPortSuffix, dbPrefix }) {
    const [data, setForm] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [logoPreview, setLogoPreview] = useState('/images/Learners%20pro.png');
    const [modalOpen, setModalOpen] = useState(false);
    const [status, setStatus] = useState('idle');
    const [activeStep, setActiveStep] = useState(1);
    const [progress, setProgress] = useState(0);
    const [errorMessage, setErrorMessage] = useState('');
    const [tenantResult, setTenantResult] = useState(null);
    const timerRef = useRef(null);

    useEffect(() => () => timerRef.current && clearInterval(timerRef.current), []);

    const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

    const handleCompanyChange = (e) => {
        const value = e.target.value;
        setForm((prev) => ({
            ...prev,
            company: value,
            subdomain: prev.subdomain === slugify(prev.company) || !prev.subdomain ? slugify(value) : prev.subdomain,
        }));
    };

    const startProgress = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        let pct = 12;
        setActiveStep(1);
        setProgress(12);
        timerRef.current = setInterval(() => {
            pct = Math.min(92, pct + 6);
            setActiveStep(pct >= 78 ? 5 : pct >= 60 ? 4 : pct >= 42 ? 3 : pct >= 24 ? 2 : 1);
            setProgress(pct);
        }, 400);
    };

    const submit = async (e) => {
        e.preventDefault();
        setErrors({});
        setErrorMessage('');
        setTenantResult(null);
        setModalOpen(true);
        setStatus('running');
        startProgress();

        try {
            const fd = new FormData();
            Object.entries({ ...data, subdomain: slugify(data.subdomain) }).forEach(([k, v]) => {
                if (v === null || v === undefined) return;
                fd.append(k, typeof v === 'boolean' ? (v ? '1' : '0') : v);
            });
            const res = await axios.post(route('saas-admin.companies.store'), fd, {
                headers: { Accept: 'application/json', 'Content-Type': 'multipart/form-data' },
            });
            clearInterval(timerRef.current);
            setActiveStep(6);
            setProgress(100);
            setTenantResult(res.data.tenant);
            setStatus('success');
        } catch (err) {
            clearInterval(timerRef.current);
            const resp = err?.response?.data || {};
            setErrors(resp.errors || {});
            setStatus('error');
            setErrorMessage(resp.message || 'Provisioning failed. Please review the form and try again.');
        }
    };

    const previewSlug = data.subdomain || 'company-slug';
    const previewUrl = `${appScheme}://${previewSlug}.${centralDomain}${appPortSuffix}`;
    const previewDb = `${dbPrefix}${previewSlug}`;

    return (
        <AuthenticatedLayout
            pageTitle="Provision New Company"
            pageSubtitle="Deploy an isolated multi-tenant company database, subdomain, custom domain, services & Owner account"
            headerActions={
                <Link href={route('saas-admin.companies.index')} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50">
                    <ArrowLeft className="w-4 h-4" /> Back to Companies
                </Link>
            }
        >
            <Head title="Provision New Company" />

            <ProvisioningProgressModal
                isOpen={modalOpen}
                status={status}
                activeStep={activeStep}
                progress={progress}
                errorMessage={errorMessage}
                validationErrors={errors}
                tenantResult={tenantResult}
                onClose={() => setModalOpen(false)}
                indexUrl={route('saas-admin.companies.index')}
            />

            <form onSubmit={submit} className="max-w-4xl space-y-6">
                <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
                    <div className="flex items-center gap-3">
                        <Globe className="w-5 h-5 text-blue-300 shrink-0" />
                        <div>
                            <p className="text-[11px] uppercase tracking-wider text-blue-200 font-bold">Live Tenant URL Preview</p>
                            <p className="font-mono text-sm font-bold">{previewUrl}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Database className="w-5 h-5 text-emerald-300 shrink-0" />
                        <div>
                            <p className="text-[11px] uppercase tracking-wider text-emerald-200 font-bold">Isolated MySQL Database</p>
                            <p className="font-mono text-sm font-bold">{previewDb}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                    <div className="flex items-center gap-2 text-slate-900 font-black text-sm border-b border-slate-100 pb-3">
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <span>1. Company Identity &amp; Domains</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
                            <input type="text" value={data.company} onChange={handleCompanyChange} placeholder="e.g. Apex Driving Academy" className="w-full rounded-xl border-slate-200 text-sm" required />
                            {errors.company && <p className="text-xs text-rose-600 mt-1">{errors.company[0] || errors.company}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Subdomain Slug *</label>
                            <input type="text" value={data.subdomain} onChange={(e) => setField('subdomain', slugify(e.target.value))} placeholder="apex-driving" className="w-full rounded-xl border-slate-200 text-sm font-mono" required />
                            {errors.subdomain && <p className="text-xs text-rose-600 mt-1">{errors.subdomain[0] || errors.subdomain}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Custom Domain (Optional)</label>
                            <input type="text" value={data.custom_domain} onChange={(e) => setField('custom_domain', e.target.value)} placeholder="portal.apexdriving.lk" className="w-full rounded-xl border-slate-200 text-sm font-mono" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                            <input type="text" value={data.phone} onChange={(e) => setField('phone', e.target.value)} placeholder="+94 77 123 4567" className="w-full rounded-xl border-slate-200 text-sm" />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 mb-1">Head Office Address</label>
                            <input type="text" value={data.address} onChange={(e) => setField('address', e.target.value)} placeholder="No 120, Galle Road, Colombo" className="w-full rounded-xl border-slate-200 text-sm" />
                        </div>
                        <div className="md:col-span-2 flex items-center gap-4 pt-1">
                            <img src={logoPreview} alt="Preview" className="w-14 h-14 rounded-xl object-contain border border-slate-200 bg-slate-50 p-1.5" />
                            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer">
                                <ImagePlus className="w-4 h-4 text-blue-600" />
                                <span>{data.logo ? data.logo.name : 'Choose Company Logo (Optional)'}</span>
                                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => { const f = e.target.files?.[0] || null; setField('logo', f); if (f) setLogoPreview(URL.createObjectURL(f)); }} />
                            </label>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                    <div className="flex items-center gap-2 text-slate-900 font-black text-sm border-b border-slate-100 pb-3">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>2. Company Owner Account (Global Company Access)</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Owner Full Name *</label>
                            <input type="text" value={data.owner_name} onChange={(e) => setField('owner_name', e.target.value)} className="w-full rounded-xl border-slate-200 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Owner Email *</label>
                            <input type="email" value={data.owner_email} onChange={(e) => setField('owner_email', e.target.value)} className="w-full rounded-xl border-slate-200 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                            <input type="password" value={data.owner_password} onChange={(e) => setField('owner_password', e.target.value)} className="w-full rounded-xl border-slate-200 text-sm" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">Confirm Password *</label>
                            <input type="password" value={data.owner_password_confirmation} onChange={(e) => setField('owner_password_confirmation', e.target.value)} className="w-full rounded-xl border-slate-200 text-sm" required />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                    <div className="flex items-center gap-2 text-slate-900 font-black text-sm border-b border-slate-100 pb-3">
                        <Bell className="w-4 h-4 text-indigo-600" />
                        <span>3. Notification &amp; SMS Services</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                        <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                            <input type="checkbox" checked={data.notification_enabled} onChange={(e) => setField('notification_enabled', e.target.checked)} className="rounded text-blue-600" />
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1"><Bell className="w-3.5 h-3.5 text-emerald-600" /> System Notifications</span>
                        </label>
                        <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50">
                            <input type="checkbox" checked={data.sms_enabled} onChange={(e) => setField('sms_enabled', e.target.checked)} className="rounded text-blue-600" />
                            <span className="text-xs font-bold text-slate-800 flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5 text-blue-600" /> SMS Gateway</span>
                        </label>
                        <input type="number" min={0} value={data.sms_balance} onChange={(e) => setField('sms_balance', Number(e.target.value || 0))} disabled={!data.sms_enabled} placeholder="Initial SMS Credits" className="w-full rounded-xl border-slate-200 text-sm disabled:bg-slate-100" />
                    </div>
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={status === 'running'} className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md disabled:opacity-60">
                        <Rocket className="w-4 h-4" />
                        <span>Deploy Company &amp; Database</span>
                    </button>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
