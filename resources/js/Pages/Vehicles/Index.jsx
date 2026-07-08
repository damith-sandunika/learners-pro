/**
 * Vehicles Index Page
 * 
 * Displays a list of all vehicles with search and filter capabilities.
 * 
 * @package Resources\JS\Pages\Vehicles
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Car, Trash2 } from 'lucide-react';
import DeleteConfirmationModal from '@/Components/DeleteConfirmationModal';

export default function Index({ vehicles, filters }) {
    const user = usePage().props.auth.user;
    const [search, setSearch] = useState(filters?.search || '');
    const [typeFilter, setTypeFilter] = useState(filters?.type || '');
    const [activeFilter, setActiveFilter] = useState(filters?.is_active !== undefined ? filters.is_active : '');
    const [deleteVehicleId, setDeleteVehicleId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    /**
     * Handle search form submission
     */
    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('vehicles.index'), {
            search: search || null,
            type: typeFilter || null,
            is_active: activeFilter !== '' ? activeFilter : null,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    /**
     * Handle delete button click
     */
    const handleDeleteClick = (vehicleId, vehicleNumber) => {
        setDeleteVehicleId({ id: vehicleId, number: vehicleNumber });
        setShowDeleteModal(true);
    };

    /**
     * Handle delete confirmation
     */
    const handleConfirmDelete = () => {
        if (!deleteVehicleId) return;
        
        setDeleting(true);
        router.delete(route('vehicles.destroy', deleteVehicleId.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowDeleteModal(false);
                setDeleteVehicleId(null);
                setDeleting(false);
            },
            onError: () => {
                setDeleting(false);
            },
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Vehicles" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Vehicles</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Vehicles</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('vehicles.create')}
                        className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                    >
                        Add Vehicle
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('vehicles.create')}
                        className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                    >
                        Add Vehicle
                    </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Search and Filter Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <form onSubmit={handleSearch} className="p-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                            {/* Search Input */}
                            <div>
                                <label htmlFor="search" className="block text-sm font-bold text-slate-900 mb-2">
                                    Search (Number, Model)
                                </label>
                                <input
                                    type="text"
                                    id="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search vehicles..."
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                />
                            </div>

                            {/* Type Filter */}
                            <div>
                                <label htmlFor="type" className="block text-sm font-bold text-slate-900 mb-2">
                                    Type
                                </label>
                                <select
                                    id="type"
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                >
                                    <option value="" className="bg-white text-slate-900">All Types</option>
                                    <option value="Manual" className="bg-white text-slate-900">Manual</option>
                                    <option value="Auto" className="bg-white text-slate-900">Auto</option>
                                </select>
                            </div>

                            {/* Active Filter */}
                            <div>
                                <label htmlFor="is_active" className="block text-sm font-bold text-slate-900 mb-2">
                                    Status
                                </label>
                                <select
                                    id="is_active"
                                    value={activeFilter}
                                    onChange={(e) => setActiveFilter(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                >
                                    <option value="" className="bg-white text-slate-900">All</option>
                                    <option value="1" className="bg-white text-slate-900">Active</option>
                                    <option value="0" className="bg-white text-slate-900">Inactive</option>
                                </select>
                            </div>

                            {/* Search Button */}
                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                                >
                                    Search
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Vehicles Table */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Vehicle Number
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Model
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Last Service
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-bold text-slate-900 uppercase tracking-wider">
                                        Actions
                                    </th>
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
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-bold text-slate-900">
                                                    {vehicle.vehicle_number}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                {vehicle.model}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                {vehicle.type}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                {formatDate(vehicle.last_service_date)}
                                            </td>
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
                                                    <Link
                                                        href={route('vehicles.show', vehicle.id)}
                                                        className="text-indigo-600 hover:text-indigo-900 font-medium"
                                                    >
                                                        View
                                                    </Link>
                                                    {(user?.is_super_admin || user?.is_branch_manager) && (
                                                        <button
                                                            onClick={() => handleDeleteClick(vehicle.id, vehicle.vehicle_number)}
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

                    {/* Pagination */}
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
            </div>

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeleteVehicleId(null);
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Vehicle"
                message={`Are you sure you want to delete vehicle "${deleteVehicleId?.number}"?`}
                itemName="vehicle"
                processing={deleting}
            />
        </AuthenticatedLayout>
    );
}

