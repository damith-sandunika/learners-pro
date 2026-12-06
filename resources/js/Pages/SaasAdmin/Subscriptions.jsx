import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Building2, CheckCircle2, Ban, Plus, MessageSquare, Bell, ArrowUpRight } from 'lucide-react';

export default function Subscriptions({ tenants, summary }) {
    const cards = [
        { label: 'Total Companies', value: summary?.total_tenants || 0, icon: Building2, color: 'bg-blue-50 text-blue-600' },
        { label: 'Active Companies', value: summary?.active_tenants || 0, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
        { label: 'SMS Enabled', value: summary?.sms_enabled_tenants || 0, icon: MessageSquare, color: 'bg-indigo-50 text-indigo-600' },
        { label: 'Total SMS Credits', value: summary?.total_sms_credits || 0, icon: Bell, color: 'bg-amber-50 text-amber-600' },
    ];

    const headerActions = (
        <Link href={route('saas-admin.companies.create')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>Provision Company</span>
        </Link>
    );

    return (
        <AuthenticatedLayout pageTitle="Tenant Subscriptions & Services" pageSubtitle="Company plans, SMS credits & active status overview" headerActions={headerActions}>
            <Head title="Subscriptions & Tenants" />

            <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {cards.map(({ label, value, icon: Icon, color }) => (
                        <div key={label} className="bg-white rounded-xl border border-slate-200 shadow-xs p-3.5 flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold text-slate-500 truncate">{label}</p>
                                <p className="text-base font-black text-slate-900">{value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                        <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Provisioned Companies</h3>
                        <span className="text-[11px] font-bold text-slate-400">15 per page</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100 text-xs">
                            <thead className="bg-slate-50">
                                <tr>
                                    {['Company', 'Domain', 'Notifications', 'SMS Credits', 'Status', 'Actions'].map((h) => (
                                        <th key={h} className={`px-3.5 py-2.5 text-[11px] font-bold text-slate-600 uppercase tracking-wider ${h === 'Actions' ? 'text-right' : 'text-left'}`}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {(tenants?.data || []).map((t) => (
                                    <tr key={t.id} className="hover:bg-slate-50/70">
                                        <td className="px-3.5 py-2.5">
                                            <p className="font-bold text-slate-900">{t.company}</p>
                                            <p className="text-[11px] text-slate-400">{t.email || '—'}</p>
                                        </td>
                                        <td className="px-3.5 py-2.5 font-mono text-blue-700">{t.domains?.[0]?.domain || t.subdomain}</td>
                                        <td className="px-3.5 py-2.5">{t.notification_enabled ? 'Enabled' : 'Disabled'}</td>
                                        <td className="px-3.5 py-2.5 font-bold">{t.sms_enabled ? `${t.sms_balance || 0} credits` : 'Off'}</td>
                                        <td className="px-3.5 py-2.5">
                                            {t.status === 'active' ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                                                    <CheckCircle2 className="w-3 h-3" /> Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold">
                                                    <Ban className="w-3 h-3" /> Suspended
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3.5 py-2.5 text-right">
                                            <Link href={route('saas-admin.companies.index')} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold">
                                                <span>Manage</span><ArrowUpRight className="w-3 h-3" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
