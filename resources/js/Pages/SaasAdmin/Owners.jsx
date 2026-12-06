import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Building2, Mail, Phone, Users } from 'lucide-react';

export default function SaasAdminOwners({ tenants }) {
    const items = tenants?.data || [];

    return (
        <AuthenticatedLayout
            pageTitle="Company Owners"
            pageSubtitle="All registered driving school company owners across the platform"
            headerActions={
                <Link href={route('saas-admin.companies.index')} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">
                    Manage Companies
                </Link>
            }
        >
            <Head title="Company Owners — SaaS Admin" />

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
                    <Users className="w-4 h-4 text-indigo-600" />
                    <h3 className="text-sm font-black text-slate-900">Company Owners Directory</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 text-xs">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase">Owner</th>
                                <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase">Company</th>
                                <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase">Domain</th>
                                <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase">Contact</th>
                                <th className="px-5 py-3 text-left font-bold text-slate-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                            {items.map((t) => (
                                <tr key={t.id} className="hover:bg-slate-50/70">
                                    <td className="px-5 py-3.5 font-bold text-slate-900">
                                        <div>{t.owner_name || 'N/A'}</div>
                                        <div className="text-[11px] text-slate-500 font-normal inline-flex items-center gap-1 mt-0.5">
                                            <Mail className="w-3 h-3" /> {t.owner_email || '—'}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 font-semibold text-slate-800">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Building2 className="w-3.5 h-3.5 text-indigo-500" /> {t.company}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 font-mono text-slate-600">{t.domains?.[0]?.domain || t.subdomain}</td>
                                    <td className="px-5 py-3.5 text-slate-600">
                                        <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" /> {t.phone || '—'}</span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${t.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                            {t.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {items.length === 0 && (
                                <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-400">No company owners found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
