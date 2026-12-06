import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import {
    Building2, Plus, Database, Globe, Bell, MessageSquare, Power, Trash2, CheckCircle2, Ban, ExternalLink,
} from 'lucide-react';

export default function Index({ companies, dbPrefix, centralDomain = 'localhost', appScheme = 'http', appPortSuffix = '' }) {
    const items = companies?.data || [];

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
        </AuthenticatedLayout>
    );
}
