import { Link } from '@inertiajs/react';
import { Car, Trash2 } from 'lucide-react';

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export default function VehiclesTable({ vehicles, user, onDeleteClick }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-200/50 backdrop-blur-sm">
                        <tr>
                            {['Vehicle Number', 'Model', 'Type', 'Last Service', 'Status'].map(h => (
                                <th key={h} className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">{h}</th>
                            ))}
                            <th className="px-6 py-3 text-right text-xs font-bold text-slate-900 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {vehicles.data.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center justify-center">
                                        <Car className="w-16 h-16 text-slate-400 mb-4" />
                                        <p className="text-slate-700 font-medium text-lg mb-1">No vehicles found</p>
                                        <p className="text-slate-600 text-sm">Add a vehicle to get started.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            vehicles.data.map((vehicle) => (
                                <tr key={vehicle.id} className="hover:bg-white/60 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">{vehicle.vehicle_number}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{vehicle.model}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{vehicle.type}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{formatDate(vehicle.last_service_date)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                            vehicle.is_active
                                                ? 'bg-green-100 text-green-800 border border-green-300'
                                                : 'bg-red-100 text-red-800 border border-red-300'
                                        }`}>
                                            {vehicle.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end space-x-3">
                                            <Link href={route('vehicles.show', vehicle.id)} className="text-indigo-600 hover:text-indigo-900 font-medium">
                                                View
                                            </Link>
                                            {(user?.is_saas_admin || user?.is_manager) && (
                                                <button
                                                    onClick={() => onDeleteClick(vehicle.id, vehicle.vehicle_number)}
                                                    className="inline-flex items-center space-x-1 px-3 py-1 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg border border-red-300 transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                    <span>Delete</span>
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {vehicles.links && vehicles.links.length > 3 && (
                <div className="px-6 py-4 border-t border-slate-200 bg-white">
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-slate-700 font-medium">
                            Showing {vehicles.from} to {vehicles.to} of {vehicles.total} results
                        </div>
                        <div className="flex space-x-2">
                            {vehicles.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    className={`px-3 py-2 text-sm rounded-lg font-medium transition-all ${
                                        link.active
                                            ? 'bg-indigo-600 text-white shadow-md'
                                            : 'bg-white/60 text-slate-900 hover:bg-white/80 border border-slate-300'
                                    } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
