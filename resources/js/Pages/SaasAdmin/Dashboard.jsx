import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Building2, CheckCircle2, CreditCard, MessageSquare, Plus, ShieldCheck } from 'lucide-react';

export default function SaasAdminDashboard({ stats = {}, recentCompanies = [], pendingTopups = [] }) {
    return (
        <AuthenticatedLayout
            pageTitle="SaaS Cloud Admin Dashboard"
            pageSubtitle="Central platform overview, tenant companies & SMS top-up requests"
            headerActions={
                <Link href={route('saas-admin.companies.create')} className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs">
                    <Plus className="w-4 h-4" /> Provision Company
                </Link>
            }
        >
            <Head title="SaaS Admin Dashboard" />

            <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Building2 className="w-5 h-5" /></div>
                        <div><p className="text-[11px] font-bold text-slate-400 uppercase">Total Companies</p><p className="text-2xl font-black text-slate-900">{stats.total_companies || 0}</p></div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div>
                        <div><p className="text-[11px] font-bold text-slate-400 uppercase">Active Companies</p><p className="text-2xl font-black text-emerald-700">{stats.active_companies || 0}</p></div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><MessageSquare className="w-5 h-5" /></div>
                        <div><p className="text-[11px] font-bold text-slate-400 uppercase">Total SMS Credits</p><p className="text-2xl font-black text-slate-900">{Number(stats.total_sms_credits || 0).toLocaleString()}</p></div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><CreditCard className="w-5 h-5" /></div>
                        <div><p className="text-[11px] font-bold text-slate-400 uppercase">Pending Top-Ups</p><p className="text-2xl font-black text-amber-600">{stats.pending_topups || 0}</p></div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-900">Recent Companies</h3>
                            <Link href={route('saas-admin.companies.index')} className="text-xs font-bold text-indigo-600 hover:underline">Manage All</Link>
                        </div>
                        <div className="divide-y divide-slate-100 text-xs">
                            {recentCompanies.map((c) => (
                                <div key={c.id} className="px-5 py-3 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        {c.logo_path ? (
                                            <img src={`/${c.logo_path}`} alt={c.company} className="w-9 h-9 rounded-lg object-cover border border-slate-200" />
                                        ) : (
                                            <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center"><ShieldCheck className="w-4 h-4" /></div>
                                        )}
                                        <div>
                                            <p className="font-bold text-slate-900">{c.company}</p>
                                            <p className="text-[11px] text-slate-500">{c.owner_name || 'Owner'} • {c.owner_email || c.subdomain}</p>
                                        </div>
                                    </div>
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${c.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                        {c.status}
                                    </span>
                                </div>
                            ))}
                            {recentCompanies.length === 0 && <p className="p-6 text-center text-slate-400">No companies provisioned yet.</p>}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-900">Pending SMS Top-Up Requests</h3>
                            <Link href={route('saas-admin.sms-topups')} className="text-xs font-bold text-indigo-600 hover:underline">View All</Link>
                        </div>
                        <div className="divide-y divide-slate-100 text-xs">
                            {pendingTopups.map((t) => (
                                <div key={t.id} className="px-5 py-3 flex items-center justify-between gap-3">
                                    <div>
                                        <p className="font-bold text-slate-900">{t.package_name}</p>
                                        <p className="text-[11px] text-slate-500">By {t.user?.name || 'Tenant'} • +{Number(t.credits).toLocaleString()} SMS</p>
                                    </div>
                                    <span className="font-black text-amber-600">LKR {Number(t.amount || 0).toLocaleString()}</span>
                                </div>
                            ))}
                            {pendingTopups.length === 0 && <p className="p-6 text-center text-slate-400">No pending top-up requests.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
