import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { Car, ArrowLeft, Edit, CheckCircle2 } from 'lucide-react';
import VehicleExpiryCards from '@/Components/Vehicles/VehicleExpiryCards';
import VehicleHistoryTable from '@/Components/Vehicles/VehicleHistoryTable';

export default function Show({ vehicle, expenses }) {
    if (!vehicle) {
        return (
            <AuthenticatedLayout pageTitle="Vehicle Not Found" pageSubtitle="Requested vehicle record could not be located">
                <Head title="Vehicle Not Found" />
                <div className="text-center py-12"><p className="text-xs text-slate-700">Vehicle not found.</p></div>
            </AuthenticatedLayout>
        );
    }

    const headerActions = (
        <>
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
        </AuthenticatedLayout>
    );
}
