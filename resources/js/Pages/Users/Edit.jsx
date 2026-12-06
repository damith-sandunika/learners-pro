import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { User, ArrowLeft } from 'lucide-react';
import UserFormFields from '@/Components/Users/UserFormFields';

export default function Edit({ user, branches }) {
    const { auth } = usePage().props;

    const availableRoles = [];
    if (auth.user?.role === 'saas_admin') {
        availableRoles.push(
            { value: 'saas_admin', label: 'SaaS Admin' },
            { value: 'owner', label: 'Company Owner (Global)' },
            { value: 'manager', label: 'Branch Manager' },
            { value: 'staff', label: 'Staff' },
            { value: 'instructor', label: 'Teacher / Instructor' }
        );
    } else if (auth.user?.role === 'owner') {
        availableRoles.push(
            { value: 'manager', label: 'Branch Manager' },
            { value: 'staff', label: 'Staff' },
            { value: 'instructor', label: 'Teacher / Instructor' }
        );
    } else {
        availableRoles.push(
            { value: 'staff', label: 'Staff' },
            { value: 'instructor', label: 'Teacher / Instructor' }
        );
    }

    const { data, setData, post, processing, errors } = useForm({
        name: user.name || '',
        email: user.email || '',
        password: '',
        password_confirmation: '',
        branch_id: user.branch_id ?? '',
        role: user.role || 'manager',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!data.password?.trim()) {
            setData('password', undefined);
            setData('password_confirmation', undefined);
            setTimeout(() => post(route('users.update', user.id), { preserveScroll: true, _method: 'PUT' }), 0);
        } else {
            post(route('users.update', user.id), { preserveScroll: true, _method: 'PUT' });
        }
    };

    const backLink = (
        <Link href={route('users.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
            <ArrowLeft className="w-3.5 h-3.5" /><span>Back to Staff</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Edit Staff Member"
            pageSubtitle={`Update details & role for ${user.name}`}
            headerActions={backLink}
        >
            <Head title={`Edit Staff: ${user.name}`} />

            <div className="max-w-4xl mx-auto">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-6">
                    <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xs shrink-0">
                            <User className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900">Staff Information</h3>
                            <p className="text-xs text-slate-500">Update staff member details and permissions</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <UserFormFields data={data} setData={setData} errors={errors} availableRoles={availableRoles} branches={branches} isEdit />

                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                            <Link href={route('users.index')} className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 transition-all">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50">
                                {processing ? 'Updating...' : 'Update Staff Member'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
