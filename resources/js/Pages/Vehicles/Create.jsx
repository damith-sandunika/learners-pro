import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, usePage } from '@inertiajs/react';
import { Car, ArrowLeft } from 'lucide-react';
import VehicleFormFields from '@/Components/Vehicles/VehicleFormFields';

export default function Create({ branches }) {
    const user = usePage()?.props?.auth?.user || null;
    const isSaasAdmin = user?.is_saas_admin || false;

    const { data, setData, post, processing, errors } = useForm({
        branch_id: '',
        vehicle_number: '',
        model: '',
        vehicle_photo: null,
        type: '',
        last_service_date: '',
        license_issued_date: '',
        license_expiry: '',
        insurance_expiry: '',
        emission_test_expiry: '',
        is_active: true,
        notes: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('vehicles.store'), { preserveScroll: true, forceFormData: true });
    };

    const backLink = (
        <Link href={route('vehicles.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Vehicles</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Add Vehicle"
            pageSubtitle="Register a training vehicle, revenue license & insurance details"
            headerActions={backLink}
        >
            <Head title="Add Vehicle" />

            <div className="w-full">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-xs p-5 sm:p-6">
                    <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xs shrink-0">
                            <Car className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900">Vehicle Information</h3>
                            <p className="text-xs text-slate-500">Enter core vehicle details (service &amp; compliance dates can be updated anytime in Vehicle View)</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5" encType="multipart/form-data">
                        <VehicleFormFields data={data} setData={setData} errors={errors} isSaasAdmin={isSaasAdmin || user?.is_owner} branches={branches} showComplianceFields={false} />

                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                            <Link href={route('vehicles.index')} className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 transition-all">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50">
                                {processing ? 'Adding...' : 'Add Vehicle'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
