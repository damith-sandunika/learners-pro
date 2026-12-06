import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Car, ArrowLeft } from 'lucide-react';
import VehicleFormFields from '@/Components/Vehicles/VehicleFormFields';

export default function Edit({ vehicle }) {
    const { data, setData, post, processing, errors } = useForm({
        vehicle_number: vehicle.vehicle_number || '',
        model: vehicle.model || '',
        vehicle_photo: null,
        type: vehicle.type || '',
        last_service_date: vehicle.last_service_date || '',
        license_issued_date: vehicle.license_issued_date || '',
        license_expiry: vehicle.license_expiry || '',
        insurance_expiry: vehicle.insurance_expiry || '',
        emission_test_expiry: vehicle.emission_test_expiry || '',
        is_active: vehicle.is_active !== undefined ? vehicle.is_active : true,
        notes: vehicle.notes || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('vehicles.update', vehicle.id), {
            preserveScroll: true,
            forceFormData: true,
            _method: 'patch',
        });
    };

    const backLink = (
        <Link href={route('vehicles.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Vehicles</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Edit Vehicle"
            pageSubtitle={`Update details for ${vehicle.vehicle_number}`}
            headerActions={backLink}
        >
            <Head title={`Edit Vehicle: ${vehicle.vehicle_number}`} />

            <div className="max-w-4xl mx-auto">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-6">
                    <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xs shrink-0">
                            <Car className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900">Vehicle Information</h3>
                            <p className="text-xs text-slate-500">Update vehicle details &amp; compliance dates</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5" encType="multipart/form-data">
                        <VehicleFormFields data={data} setData={setData} errors={errors} />

                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                            <Link href={route('vehicles.show', vehicle.id)} className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 transition-all">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50">
                                {processing ? 'Updating...' : 'Update Vehicle'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
