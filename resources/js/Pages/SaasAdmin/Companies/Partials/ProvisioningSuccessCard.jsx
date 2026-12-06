import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { CheckCircle2, Database, Globe, ExternalLink, Copy, Check, ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';

function CopyButton({ value, label = 'Copy' }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        if (!value) return;
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // Clipboard unavailable
        }
    };

    return (
        <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shrink-0"
        >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : label}
        </button>
    );
}

export default function ProvisioningSuccessCard({ tenantResult, indexUrl }) {
    return (
        <div className="p-6 sm:p-8">
            <div className="text-center pb-6 border-b border-slate-100">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-inner">
                    <ShieldCheck className="w-8 h-8" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Provisioned
                </span>
                <h3 className="text-2xl font-black text-slate-900">Company Environment Ready!</h3>
                <p className="text-sm text-slate-500 mt-1">
                    <span className="font-bold text-slate-700">{tenantResult?.name}</span> now has an isolated MySQL database and active live portal.
                </p>
                {tenantResult?.database_name && (
                    <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-700">
                        <Database className="w-3.5 h-3.5 text-blue-600" />
                        Database: {tenantResult.database_name}
                    </div>
                )}
            </div>

            <div className="mt-6 space-y-3">
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5" /> Live Portal URL
                        </p>
                        <a
                            href={tenantResult?.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-blue-900 hover:underline break-all"
                        >
                            {tenantResult?.url}
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                    </div>
                    <CopyButton value={tenantResult?.url} label="Copy URL" />
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <KeyRound className="w-3.5 h-3.5" /> Owner Login URL ({tenantResult?.owner_email})
                        </p>
                        <a
                            href={tenantResult?.login_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-slate-800 hover:underline break-all"
                        >
                            {tenantResult?.login_url}
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                    </div>
                    <CopyButton value={tenantResult?.login_url} label="Copy Login" />
                </div>

                {tenantResult?.custom_url && (
                    <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 flex items-center gap-1.5">
                                <Globe className="w-3.5 h-3.5" /> Custom Domain URL
                            </p>
                            <a
                                href={tenantResult.custom_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-900 hover:underline break-all"
                            >
                                {tenantResult.custom_url}
                                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            </a>
                        </div>
                        <CopyButton value={tenantResult.custom_url} label="Copy" />
                    </div>
                )}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Link
                    href={indexUrl}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Companies
                </Link>
                <a
                    href={tenantResult?.login_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                >
                    <span>Open Live Portal</span>
                    <ExternalLink className="w-4 h-4" />
                </a>
            </div>
        </div>
    );
}
