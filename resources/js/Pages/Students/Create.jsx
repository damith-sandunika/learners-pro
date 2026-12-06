import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import GlassButton from '@/Components/GlassButton';
import CreatePersonalSection from '@/Components/Students/Form/CreatePersonalSection';
import CreateCourseAndPaymentSection from '@/Components/Students/Form/CreateCourseAndPaymentSection';

export default function Create({ branches, licenseCategories = [] }) {
    const user = usePage()?.props?.auth?.user || null;
    const isSuperAdmin = user?.is_super_admin || false;
    const [showInitialPayment, setShowInitialPayment] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        branch_id: '',
        index_number: '',
        medical_report_number: '',
        bc_number: '',
        full_name: '',
        nic: '',
        phone: '',
        email: '',
        address: '',
        date_of_birth: '',
        license_categories: [],
        package_price: '',
        admission_date: '',
        status: 'active',
        password: '',
        initial_payment: '',
        initial_payment_date: '',
        initial_payment_remarks: '',
    });

    const getRoute = (routeName) => {
        try {
            if (typeof route === 'function') return route(routeName);
        } catch (e) {
            console.warn(`Route ${routeName} not found:`, e);
        }
        return `/${routeName.split('.').join('/')}`;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(getRoute('students.store'), { preserveScroll: true, forceFormData: true });
    };

    const backLink = (
        <a href={getRoute('students.index')} className="inline-flex items-center px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
            Back to Students
        </a>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Register Student"
            pageSubtitle="Enroll a new student, select license categories & initial payment"
            headerActions={backLink}
        >
            <Head title="Register Student" />

            <div className="max-w-5xl mx-auto">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5">
                        <CreatePersonalSection data={data} setData={setData} errors={errors} />
                        <CreateCourseAndPaymentSection
                            data={data}
                            setData={setData}
                            errors={errors}
                            isSuperAdmin={isSuperAdmin || user?.is_owner}
                            branches={branches}
                            licenseCategories={licenseCategories}
                            showInitialPayment={showInitialPayment}
                            setShowInitialPayment={setShowInitialPayment}
                        />

                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                            <a
                                href={getRoute('students.index')}
                                className="px-4 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-all"
                            >
                                Cancel
                            </a>
                            <GlassButton type="submit" variant="primary" disabled={processing}>
                                {processing ? 'Registering...' : 'Register Student'}
                            </GlassButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
