import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Building2, ArrowLeft } from 'lucide-react';
import BranchFormFields from '@/Components/Branches/BranchFormFields';

export default function Edit({ branch }) {
    const { data, setData, post, processing, errors } = useForm({
        name: branch.name || '',
        address: branch.address || '',
        phone: branch.phone || '',
        email: branch.email || '',
        map_url: branch.map_url || '',
        latitude: branch.latitude || '',
        longitude: branch.longitude || '',
        image: null,
        _method: 'PUT',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('branches.update', branch.id), { preserveScroll: true, forceFormData: true });
    };

    const backLink = (
        <Link href={route('branches.show', branch.id)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
            <ArrowLeft className="w-3.5 h-3.5" /><span>Back to Branch</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Edit Branch"
            pageSubtitle={`Update branch details for ${branch.name}`}
            headerActions={backLink}
        >
            <Head title={`Edit Branch: ${branch.name}`} />

            <div className="max-w-4xl mx-auto">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-6">
                    <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xs shrink-0">
                            <Building2 className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900">Branch Information</h3>
                            <p className="text-xs text-slate-500">Update contact details &amp; location</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <BranchFormFields data={data} setData={setData} errors={errors} branchImage={branch.image} />

                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                            <Link href={route('branches.show', branch.id)} className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 transition-all">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50">
                                {processing ? 'Updating...' : 'Update Branch'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
