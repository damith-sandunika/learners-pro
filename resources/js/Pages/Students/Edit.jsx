import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import StudentPersonalSection from '@/Components/Students/Form/StudentPersonalSection';
import StudentTrainingSection from '@/Components/Students/Form/StudentTrainingSection';

export default function Edit({ student, licenseCategories = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        full_name: student.full_name || '',
        nic: student.nic || '',
        phone: student.phone || '',
        email: student.email || '',
        address: student.address || '',
        date_of_birth: student.date_of_birth || '',
        license_categories: student.license_categories?.map(cat => cat.id) || [],
        package_price: student.package_price || '',
        admission_date: student.admission_date || '',
        status: student.status || 'active',
        password: '',
        index_number: student.index_number || '',
        medical_report_number: student.medical_report_number || '',
        bc_number: student.bc_number || '',
        training_time_period: student.training_time_period || 0,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        setData('_method', 'PATCH');
        post(route('students.update', student.id), {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    const backLink = (
        <Link
            href={route('students.show', student.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all"
        >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Profile</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Edit Student"
            pageSubtitle={`Update profile & training details for ${student.full_name}`}
            headerActions={backLink}
        >
            <Head title={`Edit: ${student.full_name}`} />

            <div className="mx-auto max-w-4xl">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <StudentPersonalSection data={data} setData={setData} errors={errors} />
                        <StudentTrainingSection data={data} setData={setData} errors={errors} licenseCategories={licenseCategories} />

                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                            <Link
                                href={route('students.show', student.id)}
                                className="px-4 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-all"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-all shadow-xs disabled:opacity-50 inline-flex items-center gap-1.5"
                            >
                                <Save className="w-3.5 h-3.5" />
                                <span>{processing ? 'Updating...' : 'Update Student'}</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
