import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { CheckCircle2, AlertTriangle, Database, RefreshCw, HardDrive, Layers, Server, Rocket } from 'lucide-react';

export default function Deploy({ systemStatus }) {
    const [running, setRunning] = useState(null);

    const runAction = (action) => {
        setRunning(action);
        router.post(route('saas-admin.deploy.action'), { action }, {
            preserveScroll: true,
            onFinish: () => setRunning(null),
        });
    };

    const checks = [
        { label: 'Database Connection', ok: systemStatus.db_connected, detail: `${systemStatus.db_connection?.toUpperCase()} (${systemStatus.db_connected ? 'Connected' : 'Error'})` },
        { label: 'Database Migrations', ok: systemStatus.pending_migrations === 0, detail: systemStatus.pending_migrations === 0 ? 'All migrations up to date' : `${systemStatus.pending_migrations} pending` },
        { label: 'Frontend Vite Bundle', ok: systemStatus.assets_built, detail: systemStatus.assets_built ? 'public/build/manifest.json ready' : 'Run npm run build' },
        { label: 'Public Storage Symlink', ok: systemStatus.storage_linked, detail: systemStatus.storage_linked ? 'public/storage linked' : 'Not linked' },
    ];

    const actions = [
        { key: 'optimize_clear', label: 'Clear All Caches', desc: 'Clear config, route, view, and compiled caches', icon: RefreshCw, tone: 'bg-blue-600 hover:bg-blue-700 text-white' },
        { key: 'cache_clear', label: 'Flush Application Cache', desc: 'Clear dashboard & tenant query caches', icon: Layers, tone: 'bg-indigo-600 hover:bg-indigo-700 text-white' },
        { key: 'migrate', label: 'Run Pending Migrations', desc: 'Safely execute pending database migrations', icon: Database, tone: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
        { key: 'storage_link', label: 'Link Public Storage', desc: 'Ensure public/storage symlink is active', icon: HardDrive, tone: 'bg-slate-800 hover:bg-slate-900 text-white' },
    ];

    return (
        <AuthenticatedLayout
            pageTitle="Deploy & Provisioning Center"
            pageSubtitle="Production readiness checks, tenant migrations, and cache control"
        >
            <Head title="Deploy & Provisioning" />

            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {checks.map((item) => (
                        <div key={item.label} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-xs font-bold text-slate-500">{item.label}</span>
                                {item.ok ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertTriangle className="w-5 h-5 text-amber-500" />}
                            </div>
                            <p className="text-sm font-black text-slate-900">{item.detail}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                <Rocket className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-slate-900">Deployment Operations</h3>
                                <p className="text-xs text-slate-500 font-medium">Execute safe maintenance and provisioning tasks</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {actions.map(({ key, label, desc, icon: Icon, tone }) => (
                                <div key={key} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-2 font-black text-sm text-slate-900">
                                            <Icon className="w-4 h-4 text-blue-600" />
                                            <span>{label}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1">{desc}</p>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={running !== null}
                                        onClick={() => runAction(key)}
                                        className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all disabled:opacity-50 ${tone}`}
                                    >
                                        {running === key ? 'Running...' : label}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                                <Server className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-slate-900">Runtime Environment</h3>
                                <p className="text-xs text-slate-500 font-medium">Active server configuration</p>
                            </div>
                        </div>
                        <dl className="space-y-3 text-xs">
                            {[
                                ['PHP Version', systemStatus.php_version],
                                ['Laravel Version', systemStatus.laravel_version],
                                ['Environment', systemStatus.app_env],
                                ['Debug Mode', systemStatus.app_debug ? 'Enabled' : 'Disabled'],
                                ['Queue Driver', systemStatus.queue_driver],
                                ['Cache Store', systemStatus.cache_driver],
                                ['Session Driver', systemStatus.session_driver],
                                ['Active Branches', systemStatus.tenant_count],
                            ].map(([k, v]) => (
                                <div key={k} className="flex items-center justify-between py-1.5 border-b border-slate-100 last:border-0">
                                    <dt className="font-bold text-slate-500">{k}</dt>
                                    <dd className="font-black text-slate-900">{String(v)}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
