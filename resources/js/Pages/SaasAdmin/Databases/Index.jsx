import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Database, RefreshCw, Globe, CheckCircle2, Ban } from 'lucide-react';

export default function Index({ tenants }) {
    const items = tenants?.data || [];

    const handleMigrateOne = (tenant) => {
        router.post(route('saas-admin.databases.migrate', tenant.id), {}, { preserveScroll: true });
    };

    const handleMigrateAll = () => {
        router.post(route('saas-admin.databases.migrate-all'), {}, { preserveScroll: true });
    };

    const headerActions = (
        <button
            type="button"
            onClick={handleMigrateAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
        >
            <RefreshCw className="w-4 h-4" />
            <span>Migrate All Databases</span>
        </button>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Database Control Center"
            pageSubtitle="Inspect isolated MySQL tenant schemas and push zero-downtime migrations across companies"
            headerActions={headerActions}
        >
            <Head title="Database Control — SaaS Admin" />

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900">Company Tenant Databases</h3>
                    <span className="text-xs font-bold text-slate-400">15 per page</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50">
                            <tr>
                                {['Company', 'Primary Domain', 'MySQL Database', 'Status', 'Action'].map((h) => (
                                    <th
                                        key={h}
                                        className={`px-6 py-3 text-xs font-bold text-slate-600 uppercase tracking-wider ${
                                            h === 'Action' ? 'text-right' : 'text-left'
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
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                                        No company databases provisioned yet.
                                    </td>
                                </tr>
                            ) : (
                                items.map((tenant) => (
                                    <tr key={tenant.id} className="hover:bg-slate-50/70">
                                        <td className="px-6 py-4 font-bold text-slate-900">{tenant.company}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
                                                <Globe className="w-3.5 h-3.5" />
                                                {tenant.domain || '—'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                                                <Database className="w-3.5 h-3.5 text-indigo-600" />
                                                {tenant.database_name}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {tenant.status === 'active' ? (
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
                                            <button
                                                type="button"
                                                onClick={() => handleMigrateOne(tenant)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                                            >
                                                <RefreshCw className="w-3.5 h-3.5" /> Migrate
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
