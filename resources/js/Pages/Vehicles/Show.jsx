import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Car, ArrowLeft, Edit, CheckCircle2, CalendarCheck, X } from 'lucide-react';
import VehicleExpiryCards from '@/Components/Vehicles/VehicleExpiryCards';
import VehicleHistoryTable from '@/Components/Vehicles/VehicleHistoryTable';

const toDateInput = (val) => (val ? String(val).slice(0, 10) : '');

export default function Show({ vehicle, expenses }) {
    const [showComplianceModal, setShowComplianceModal] = useState(false);

    const { data, setData, patch, processing, errors } = useForm({
        vehicle_number: vehicle?.vehicle_number || '',
        model: vehicle?.model || '',
        type: vehicle?.type || 'Manual',
        last_service_date: toDateInput(vehicle?.last_service_date),
        license_issued_date: toDateInput(vehicle?.license_issued_date),
        license_expiry: toDateInput(vehicle?.license_expiry),
        insurance_expiry: toDateInput(vehicle?.insurance_expiry),
        emission_test_expiry: toDateInput(vehicle?.emission_test_expiry),
    });

    if (!vehicle) {
        return (
            <AuthenticatedLayout pageTitle="Vehicle Not Found" pageSubtitle="Requested vehicle record could not be located">
                <Head title="Vehicle Not Found" />
                <div className="text-center py-12"><p className="text-xs text-slate-700">Vehicle not found.</p></div>
            </AuthenticatedLayout>
        );
    }

    const openComplianceModal = () => {
        setData({
            vehicle_number: vehicle.vehicle_number || '',
            model: vehicle.model || '',
            type: vehicle.type || 'Manual',
            last_service_date: toDateInput(vehicle.last_service_date),
            license_issued_date: toDateInput(vehicle.license_issued_date),
            license_expiry: toDateInput(vehicle.license_expiry),
            insurance_expiry: toDateInput(vehicle.insurance_expiry),
            emission_test_expiry: toDateInput(vehicle.emission_test_expiry),
        });
        setShowComplianceModal(true);
    };

    const handleComplianceSubmit = (e) => {
        e.preventDefault();
        patch(route('vehicles.update', vehicle.id), {
            preserveScroll: true,
            onSuccess: () => setShowComplianceModal(false),
        });
    };

    const today = new Date().toISOString().split('T')[0];
    const inputCls = 'w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500';

    const headerActions = (
        <>
            <button
                type="button"
                onClick={openComplianceModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
            >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Update Service &amp; Compliance</span>
            </button>
            <Link href={route('vehicles.edit', vehicle.id)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all">
                <Edit className="w-3.5 h-3.5" />
                <span>Edit Vehicle</span>
            </Link>
            <Link href={route('vehicles.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
            </Link>
        </>
    );

    return (
        <AuthenticatedLayout
            pageTitle={vehicle.vehicle_number || 'Vehicle Details'}
            pageSubtitle={vehicle.model || 'Vehicle Profile & Compliance History'}
            headerActions={headerActions}
        >
            <Head title={`${vehicle.vehicle_number} - Vehicle Profile`} />

            <div className="space-y-4">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                        <div className="relative">
                            {vehicle.vehicle_photo ? (
                                <img src={`/storage/${vehicle.vehicle_photo}`} alt={vehicle.vehicle_number} className="w-full h-64 object-cover rounded-xl border-2 border-slate-300 shadow-sm" />
                            ) : (
                                <div className="w-full h-64 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-sm">
                                    <Car className="w-24 h-24 text-white opacity-50" />
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col justify-center space-y-4">
                            <div>
                                <h3 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-2">{vehicle.vehicle_number || 'N/A'}</h3>
                                <p className="text-xl font-semibold text-slate-700">{vehicle.model || 'N/A'}</p>
                                <p className="text-lg text-slate-600 mt-1">{vehicle.type || 'N/A'}</p>
                            </div>

                            <div className="pt-4 border-t border-slate-300">
                                <div className="flex items-center space-x-2">
                                    {vehicle.is_active ? (
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border-2 border-green-500">
                                            <CheckCircle2 className="w-3 h-3 mr-1" />Active
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800 border-2 border-gray-500">
                                            Inactive
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <VehicleExpiryCards vehicle={vehicle} />
                <VehicleHistoryTable expenses={expenses} />

                {vehicle.notes && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Additional Notes</h3>
                        <p className="text-slate-700 leading-relaxed">{vehicle.notes}</p>
                    </div>
                )}
            </div>

            {showComplianceModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4 py-6">
                        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setShowComplianceModal(false)} />
                        <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
                            <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold">Update Service &amp; Compliance Dates</h3>
                                    <p className="text-xs text-emerald-100">{vehicle.vehicle_number} — Regular renewal records</p>
                                </div>
                                <button type="button" onClick={() => setShowComplianceModal(false)} className="p-1.5 rounded-lg hover:bg-white/15">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleComplianceSubmit} className="p-6 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Last Service Date</label>
                                        <input type="date" max={today} value={data.last_service_date} onChange={(e) => setData('last_service_date', e.target.value)} className={inputCls} />
                                        {errors.last_service_date && <p className="text-xs text-rose-600 mt-1">{errors.last_service_date}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">License Issued Date</label>
                                        <input type="date" max={today} value={data.license_issued_date} onChange={(e) => setData('license_issued_date', e.target.value)} className={inputCls} />
                                        {errors.license_issued_date && <p className="text-xs text-rose-600 mt-1">{errors.license_issued_date}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">License Expiry Date</label>
                                        <input type="date" value={data.license_expiry} onChange={(e) => setData('license_expiry', e.target.value)} className={inputCls} />
                                        {errors.license_expiry && <p className="text-xs text-rose-600 mt-1">{errors.license_expiry}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Insurance Expiry Date</label>
                                        <input type="date" value={data.insurance_expiry} onChange={(e) => setData('insurance_expiry', e.target.value)} className={inputCls} />
                                        {errors.insurance_expiry && <p className="text-xs text-rose-600 mt-1">{errors.insurance_expiry}</p>}
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Emission Test Expiry Date</label>
                                        <input type="date" value={data.emission_test_expiry} onChange={(e) => setData('emission_test_expiry', e.target.value)} className={inputCls} />
                                        {errors.emission_test_expiry && <p className="text-xs text-rose-600 mt-1">{errors.emission_test_expiry}</p>}
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                    <button type="button" onClick={() => setShowComplianceModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={processing} className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs disabled:opacity-50">
                                        {processing ? 'Saving...' : 'Save Dates'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
