import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    Building2, Plus, Database, Globe, Bell, MessageSquare, Power, Trash2, CheckCircle2, Ban, ExternalLink, Pencil, X, Upload,
} from 'lucide-react';

export default function Index({ companies, dbPrefix, centralDomain = 'localhost', appScheme = 'http', appPortSuffix = '' }) {
    const items = companies?.data || [];
    const [editingCompany, setEditingCompany] = useState(null);

    const editForm = useForm({
        company: '',
        phone: '',
        address: '',
        owner_name: '',
        owner_email: '',
        plan: 'standard',
        status: 'active',
        notification_enabled: true,
        sms_enabled: false,
        sms_balance: 0,
        sms_rate: 2.5,
        logo: null,
    });

    const openEditModal = (company) => {
        setEditingCompany(company);
        editForm.setData({
            company: company.company || '',
            phone: company.phone || '',
            address: company.address || '',
            owner_name: company.owner_name || '',
            owner_email: company.owner_email || '',
            plan: company.plan || 'standard',
            status: company.status || 'active',
            notification_enabled: Boolean(company.notification_enabled),
            sms_enabled: Boolean(company.sms_enabled),
            sms_balance: company.sms_balance ?? 0,
            sms_rate: company.sms_rate ?? 2.5,
            logo: null,
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (!editingCompany) return;
        editForm.post(route('saas-admin.companies.update', editingCompany.id), {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => setEditingCompany(null),
        });
    };

    const buildLiveUrl = (company) => {
        const domain = company.domains?.[0]?.domain || `${company.subdomain}.${centralDomain}`;
        return `${appScheme}://${domain}${appPortSuffix}`;
    };

    const handleToggleStatus = (tenant) => {
        router.post(route('saas-admin.companies.toggle-status', tenant.id), {}, { preserveScroll: true });
    };

    const handleDelete = (tenant) => {
        if (!confirm(`Delete company "${tenant.company}" and permanently drop its isolated database "${dbPrefix}${tenant.id}"?`)) {
            return;
        }
        router.delete(route('saas-admin.companies.destroy', tenant.id), { preserveScroll: true });
    };

    const headerActions = (
        <Link
            href={route('saas-admin.companies.create')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
        >
            <Plus className="w-4 h-4" />
            <span>Provision Company</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Companies (Tenants)"
            pageSubtitle="Isolated multi-tenant driving school companies, dedicated databases, domains & services"
            headerActions={headerActions}
        >
            <Head title="Companies — SaaS Admin" />

            <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500">Total Companies</p>
                            <p className="text-2xl font-black text-slate-900">{companies?.total || items.length}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500">Active Companies</p>
                            <p className="text-2xl font-black text-slate-900">
                                {items.filter((c) => c.status === 'active').length}
                            </p>
                        </div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                            <Database className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500">Isolation Mode</p>
                            <p className="text-sm font-black text-slate-900 mt-0.5">Dedicated DB per Company</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-sm font-black text-slate-900">Provisioned Company Tenants</h3>
                        <span className="text-xs font-bold text-slate-400">15 per page</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50">
                                <tr>
                                    {['Company & Contact', 'Domains', 'Isolated Database', 'Services', 'Status', 'Actions'].map((h) => (
                                        <th
                                            key={h}
                                            className={`px-6 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider ${
                                                h === 'Actions' ? 'text-right' : 'text-left'
                                            }`}
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {items.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-sm">
                                            No companies provisioned yet. Click &quot;Provision Company&quot; to launch the first tenant.
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((company) => (
                                        <tr key={company.id} className="hover:bg-slate-50/70 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={company.logo_path ? `/${company.logo_path.replace(/^\/+/, '')}` : '/images/Learners%20pro.png'}
                                                        alt={company.company}
                                                        className="w-10 h-10 rounded-xl object-contain border border-slate-200 bg-white p-1 shrink-0"
                                                    />
                                                    <div>
                                                        <div className="font-bold text-slate-900">{company.company}</div>
                                                        <div className="text-xs text-slate-500">{company.email || company.phone || '—'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    {(company.domains || []).map((d) => {
                                                        const href = `${appScheme}://${d.domain}${appPortSuffix}`;
                                                        return (
                                                            <a
                                                                key={d.id}
                                                                href={href}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-0.5 rounded-lg w-fit transition-colors"
                                                            >
                                                                <Globe className="w-3 h-3" />
                                                                <span>{href}</span>
                                                                <ExternalLink className="w-3 h-3" />
                                                            </a>
                                                        );
                                                    })}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                                                    <Database className="w-3.5 h-3.5 text-indigo-500" />
                                                    {dbPrefix}{company.id}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                                            company.notification_enabled
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-slate-100 text-slate-400'
                                                        }`}
                                                    >
                                                        <Bell className="w-3 h-3" /> Alerts
                                                    </span>
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                                            company.sms_enabled
                                                                ? 'bg-blue-50 text-blue-700'
                                                                : 'bg-slate-100 text-slate-400'
                                                        }`}
                                                    >
                                                        <MessageSquare className="w-3 h-3" /> SMS ({company.sms_balance || 0})
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {company.status === 'active' ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                                                        <CheckCircle2 className="w-3.5 h-3.5" /> Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                                                        <Ban className="w-3.5 h-3.5" /> Suspended
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(company)}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                                                        title="Edit Company & Logo"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                        <span>Edit</span>
                                                    </button>
                                                    <a
                                                        href={buildLiveUrl(company)}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                                                        title="Open Live Company Portal"
                                                    >
                                                        <span>Live</span>
                                                        <ExternalLink className="w-3.5 h-3.5" />
                                                    </a>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleStatus(company)}
                                                        className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                                                        title={company.status === 'active' ? 'Suspend Company' : 'Activate Company'}
                                                    >
                                                        <Power className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(company)}
                                                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                                        title="Delete Company & Database"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {editingCompany && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4 py-6">
                        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setEditingCompany(null)} />
                        <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden">
                            <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold">Edit Company: {editingCompany.company}</h3>
                                    <p className="text-xs text-indigo-100">Update company profile, owner info, SMS credits &amp; logo</p>
                                </div>
                                <button type="button" onClick={() => setEditingCompany(null)} className="p-1.5 rounded-lg hover:bg-white/15">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={submitEdit} className="p-6 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Company Name *</label>
                                        <input required value={editForm.data.company} onChange={(e) => editForm.setData('company', e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
                                        <input value={editForm.data.phone} onChange={(e) => editForm.setData('phone', e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Owner Name</label>
                                        <input value={editForm.data.owner_name} onChange={(e) => editForm.setData('owner_name', e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Owner Email</label>
                                        <input type="email" value={editForm.data.owner_email} onChange={(e) => editForm.setData('owner_email', e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                                        <select value={editForm.data.status} onChange={(e) => editForm.setData('status', e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold">
                                            <option value="active">Active</option>
                                            <option value="suspended">Suspended</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">SMS Balance</label>
                                        <input type="number" min="0" value={editForm.data.sms_balance} onChange={(e) => editForm.setData('sms_balance', e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
                                    <input value={editForm.data.address} onChange={(e) => editForm.setData('address', e.target.value)} className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm" />
                                </div>
                                <div className="flex flex-wrap gap-4">
                                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                                        <input type="checkbox" checked={editForm.data.sms_enabled} onChange={(e) => editForm.setData('sms_enabled', e.target.checked)} className="rounded text-indigo-600" />
                                        SMS Enabled
                                    </label>
                                    <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                                        <input type="checkbox" checked={editForm.data.notification_enabled} onChange={(e) => editForm.setData('notification_enabled', e.target.checked)} className="rounded text-indigo-600" />
                                        Notifications Enabled
                                    </label>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        <span className="inline-flex items-center gap-1"><Upload className="w-3.5 h-3.5" /> Company Logo (SaaS Admin Only)</span>
                                    </label>
                                    <input type="file" accept="image/*" onChange={(e) => editForm.setData('logo', e.target.files?.[0] ?? null)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs" />
                                </div>
                                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                    <button type="button" onClick={() => setEditingCompany(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">Cancel</button>
                                    <button type="submit" disabled={editForm.processing} className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50">
                                        {editForm.processing ? 'Saving...' : 'Update Company'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
