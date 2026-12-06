import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Search } from 'lucide-react';
import DeleteConfirmationModal from '@/Components/DeleteConfirmationModal';
import VehiclesTable from '@/Components/Vehicles/VehiclesTable';

export default function Index({ vehicles, filters }) {
    const user = usePage().props.auth.user;
    const [search, setSearch] = useState(filters?.search || '');
    const [typeFilter, setTypeFilter] = useState(filters?.type ?? '');
    const [activeFilter, setActiveFilter] = useState(filters?.is_active ?? '');
    const [deleteVehicleId, setDeleteVehicleId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('vehicles.index'), {
            search: search || null,
            type: typeFilter || null,
            is_active: activeFilter !== '' ? activeFilter : null,
        }, { preserveState: true, replace: true });
    };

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
            onError: () => setDeleting(false),
        });
    };

    const addBtn = (
        <Link
            href={route('vehicles.create')}
            className="inline-flex items-center px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
        >
            Add Vehicle
        </Link>
    );

    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none transition-all';
    const labelCls = 'block text-[11px] font-bold text-slate-600 mb-1';

    return (
        <AuthenticatedLayout
            pageTitle="Vehicles"
            pageSubtitle="Manage training vehicles, revenue licenses & insurance"
            headerActions={addBtn}
        >
            <Head title="Vehicles" />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <form onSubmit={handleSearch} className="p-2.5 sm:p-4">
                        <div className="grid grid-cols-6 sm:grid-cols-4 gap-1.5 sm:gap-2.5 items-end">
                            <div className="col-span-2 sm:col-span-1">
                                <label htmlFor="search" className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Search (Number, Model)</label>
                                <input id="search" type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className={`${fieldCls} placeholder-slate-400`} />
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                                <label htmlFor="type" className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Type</label>
                                <select id="type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className={fieldCls}>
                                    <option value="">Types</option>
                                    <option value="Manual">Manual</option>
                                    <option value="Auto">Auto</option>
                                </select>
                            </div>
                            <div className="col-span-1">
                                <label htmlFor="is_active" className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Status</label>
                                <select id="is_active" value={activeFilter} onChange={(e) => setActiveFilter(e.target.value)} className={fieldCls}>
                                    <option value="">All</option>
                                    <option value="1">Active</option>
                                    <option value="0">Inactive</option>
                                </select>
                            </div>
                            <div className="col-span-1">
                                <button type="submit" title="Search" className="w-full px-2 sm:px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all inline-flex items-center justify-center gap-1.5">
                                    <Search className="w-3.5 h-3.5" /><span className="hidden sm:inline">Search</span>
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                <VehiclesTable
                    vehicles={vehicles}
                    user={user}
                    onDeleteClick={(id, number) => {
                        setDeleteVehicleId({ id, number });
                        setShowDeleteModal(true);
                    }}
                />
            </div>

            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => { setShowDeleteModal(false); setDeleteVehicleId(null); }}
                onConfirm={handleConfirmDelete}
                title="Delete Vehicle"
                message={`Are you sure you want to delete vehicle "${deleteVehicleId?.number}"?`}
                itemName="vehicle"
                processing={deleting}
            />
        </AuthenticatedLayout>
    );
}
