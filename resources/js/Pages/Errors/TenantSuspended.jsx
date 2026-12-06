import { Head } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react';

export default function TenantSuspended({ company }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <Head title="Account Suspended" />
            <div className="max-w-md w-full bg-white rounded-2xl border border-rose-200 shadow-lg p-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                    <ShieldAlert className="w-7 h-7" />
                </div>
                <h1 className="text-xl font-black text-slate-900">Workspace Suspended</h1>
                <p className="text-xs text-slate-600 leading-relaxed">
                    Access to <span className="font-bold text-slate-800">{company || 'this company workspace'}</span> has been temporarily suspended by the platform administrator. Please contact support to restore access.
                </p>
            </div>
        </div>
    );
}
