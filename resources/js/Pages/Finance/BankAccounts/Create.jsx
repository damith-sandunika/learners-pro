import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';

export default function BankAccountCreate() {
    const { data, setData, post, processing, errors } = useForm({
        bank_name: '',
        account_name: '',
        account_number: '',
        branch_name: '',
        swift_code: '',
        opening_balance: 0,
        is_default: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('bank-accounts.store'));
    };

    const fieldCls = 'w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:border-blue-500 outline-none';

    return (
        <AuthenticatedLayout
            pageTitle="Add Company Bank Account"
            pageSubtitle="Register a new bank account for deposits, settlements, and statements"
            headerActions={
                <Link href={route('bank-accounts.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to Bank Accounts
                </Link>
            }
        >
            <Head title="Add Bank Account" />
            <form onSubmit={submit} className="max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5">Bank Name *</label>
                        <input required value={data.bank_name} onChange={(e) => setData('bank_name', e.target.value)} className={fieldCls} placeholder="e.g. Commercial Bank" />
                        {errors.bank_name && <p className="text-[11px] text-rose-600 mt-1">{errors.bank_name}</p>}
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5">Account Name *</label>
                        <input required value={data.account_name} onChange={(e) => setData('account_name', e.target.value)} className={fieldCls} placeholder="e.g. Learners Pro (Pvt) Ltd" />
                        {errors.account_name && <p className="text-[11px] text-rose-600 mt-1">{errors.account_name}</p>}
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5">Account Number *</label>
                        <input required value={data.account_number} onChange={(e) => setData('account_number', e.target.value)} className={fieldCls} />
                        {errors.account_number && <p className="text-[11px] text-rose-600 mt-1">{errors.account_number}</p>}
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5">Branch Name</label>
                        <input value={data.branch_name} onChange={(e) => setData('branch_name', e.target.value)} className={fieldCls} />
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5">SWIFT Code</label>
                        <input value={data.swift_code} onChange={(e) => setData('swift_code', e.target.value)} className={fieldCls} />
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1.5">Opening Balance (LKR) *</label>
                        <input type="number" min="0" step="0.01" required value={data.opening_balance} onChange={(e) => setData('opening_balance', e.target.value)} className={fieldCls} />
                    </div>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <input type="checkbox" checked={data.is_default} onChange={(e) => setData('is_default', e.target.checked)} className="rounded text-blue-600" />
                    Set as Primary Default Receiving Account
                </label>
                <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                    <Link href={route('bank-accounts.index')} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600">Cancel</Link>
                    <button type="submit" disabled={processing} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold">
                        <Save className="w-3.5 h-3.5" /> Save Bank Account
                    </button>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
