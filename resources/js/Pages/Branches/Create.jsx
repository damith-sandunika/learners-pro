import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Building2, ArrowLeft } from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        address: '',
        phone: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('branches.store'), { preserveScroll: true });
    };

    const backLink = (
        <Link href={route('branches.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Branches</span>
        </Link>
    );

    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500';
    const labelCls = 'block text-[11px] font-bold text-slate-600 mb-1';

    return (
        <AuthenticatedLayout
            pageTitle="Create Branch"
            pageSubtitle="Add a new branch office to your company (assign Managers & Staff via Staff Management)"
            headerActions={backLink}
        >
            <Head title="Create Branch" />

            <div className="max-w-3xl mx-auto">
                <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="bg-slate-50 border-b border-slate-200 px-4 py-3.5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4 text-indigo-600" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900">Branch Details</h3>
                            <p className="text-[11px] text-slate-500">Enter branch name, address &amp; contact number</p>
                        </div>
                    </div>

                    <div className="p-4 sm:p-5 space-y-4">
                        <div>
                            <label htmlFor="name" className={labelCls}>Branch Name <span className="text-rose-500">*</span></label>
                            <input
                                id="name"
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className={fieldCls}
                                placeholder="e.g., Colombo Main Branch"
                                required
                            />
                            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
                        </div>

                        <div>
                            <label htmlFor="phone" className={labelCls}>Phone Number</label>
                            <input
                                id="phone"
                                type="text"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                className={fieldCls}
                                placeholder="e.g., 011 234 5678"
                            />
                            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                        </div>

                        <div>
                            <label htmlFor="address" className={labelCls}>Physical Address</label>
                            <textarea
                                id="address"
                                value={data.address}
                                onChange={(e) => setData('address', e.target.value)}
                                rows={2}
                                className={`${fieldCls} resize-none`}
                                placeholder="Enter the branch address"
                            />
                            {errors.address && <p className="mt-1 text-xs text-rose-600">{errors.address}</p>}
                        </div>

                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                            <Link href={route('branches.index')} className="px-4 py-2 bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs disabled:opacity-60">
                                {processing ? 'Creating...' : 'Create Branch'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
