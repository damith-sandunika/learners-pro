import { CheckCircle2, Loader2, AlertTriangle, ArrowLeft, Server, CircleDot } from 'lucide-react';
import ProvisioningSuccessCard from './ProvisioningSuccessCard';

const PROVISIONING_STEPS = [
    { step: 1, title: 'Central Registry & Subdomain Validation', description: 'Reserving subdomain slug, checking domain uniqueness & saving company profile' },
    { step: 2, title: 'Dedicated MySQL Database Creation', description: 'Spawning isolated tenant database (learners_tenant_<slug>)' },
    { step: 3, title: 'Tenant Schema Migration & Indexing', description: 'Migrating students, branches, payments, vehicles, sessions & DSR tables' },
    { step: 4, title: 'Company Owner Account Creation', description: 'Creating global Company Owner user inside the isolated tenant database' },
    { step: 5, title: 'Domain Routing, Notifications & SMS Activation', description: 'Binding live subdomain / custom domain URL & service configuration' },
];

export default function ProvisioningProgressModal({
    isOpen, status, activeStep, progress, errorMessage, validationErrors = {}, tenantResult, onClose, indexUrl,
}) {
    if (!isOpen) return null;

    const validationEntries = Object.entries(validationErrors).flatMap(([field, msgs]) =>
        (Array.isArray(msgs) ? msgs : [msgs]).map((msg) => ({ field, msg }))
    );
    const isError = status === 'error';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] overflow-y-auto">
                {status === 'success' ? (
                    <ProvisioningSuccessCard tenantResult={tenantResult} indexUrl={indexUrl} />
                ) : (
                    <div className="p-6 sm:p-8">
                        <div className="flex items-start gap-4 pb-6 border-b border-slate-100">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isError ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>
                                {isError ? <AlertTriangle className="w-6 h-6" /> : <Server className="w-6 h-6 animate-pulse" />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-extrabold text-slate-900">
                                    {isError ? 'Provisioning Failed' : 'Provisioning Company Environment'}
                                </h3>
                                <p className="text-sm text-slate-500 mt-0.5">
                                    {isError
                                        ? 'Please review the issue below and return to the form.'
                                        : 'Please wait while we create the isolated database, run migrations, and create users...'}
                                </p>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 ${isError ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-700'}`}>
                                {Math.round(progress)}%
                            </span>
                        </div>

                        <div className="mt-5 mb-6 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ease-out ${isError ? 'bg-rose-500' : 'bg-gradient-to-r from-blue-600 to-indigo-600'}`}
                                style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
                            />
                        </div>

                        <div className="space-y-3">
                            {PROVISIONING_STEPS.map((item) => {
                                const isDone = !isError && activeStep > item.step;
                                const isCurrent = activeStep === item.step && status === 'running';
                                const isFailed = activeStep === item.step && isError;
                                const cardClass = isDone
                                    ? 'bg-emerald-50/60 border-emerald-200'
                                    : isCurrent
                                        ? 'bg-blue-50/80 border-blue-300 shadow-sm'
                                        : isFailed
                                            ? 'bg-rose-50/70 border-rose-200'
                                            : 'bg-slate-50/60 border-slate-200/70 opacity-70';

                                return (
                                    <div key={item.step} className={`flex items-start gap-3.5 p-3.5 rounded-xl border transition-all ${cardClass}`}>
                                        <div className="mt-0.5 shrink-0">
                                            {isDone ? (
                                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                            ) : isCurrent ? (
                                                <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                                            ) : isFailed ? (
                                                <AlertTriangle className="w-5 h-5 text-rose-600" />
                                            ) : (
                                                <CircleDot className="w-5 h-5 text-slate-400" />
                                            )}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-extrabold text-slate-900">
                                                Step {item.step}: {item.title}
                                            </p>
                                            <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {isError && (
                            <div className="mt-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-2">
                                <p className="font-bold">{errorMessage}</p>
                                {validationEntries.length > 0 && (
                                    <ul className="list-disc pl-4 space-y-0.5">
                                        {validationEntries.map(({ field, msg }, idx) => (
                                            <li key={`${field}-${idx}`}><span className="font-semibold">{field}:</span> {msg}</li>
                                        ))}
                                    </ul>
                                )}
                                <div className="pt-2">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
                                    >
                                        <ArrowLeft className="w-3.5 h-3.5" /> Return to Form
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
