/**
 * Branch Show Page
 * 
 * Displays detailed information about a branch with tabs for Students, Staff, and Vehicles.
 * 
 * @package Resources\JS\Pages\Branches
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Building2, Users, GraduationCap, Car, Edit, Phone, Mail, MapPin, Plus, X } from 'lucide-react';

export default function Show({ branch }) {
    const [activeTab, setActiveTab] = useState('students');
    const [showVehicleModal, setShowVehicleModal] = useState(false);
    
    const { data: vehicleData, setData: setVehicleData, post: postVehicle, processing: vehicleProcessing, errors: vehicleErrors, reset: resetVehicle } = useForm({
        vehicle_number: '',
        model: '',
        type: 'Manual',
        last_service_date: '',
        is_active: true,
        notes: '',
        branch_id: branch.id,
    });

    /**
     * Format currency in LKR
     */
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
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

    const tabs = [
        { id: 'students', name: 'Students', icon: GraduationCap, count: branch.students?.length || branch.students_count || 0 },
        { id: 'staff', name: 'Staff', icon: Users, count: branch.users?.length || branch.users_count || 0 },
        { id: 'vehicles', name: 'Vehicles', icon: Car, count: branch.vehicles?.length || branch.vehicles_count || 0 },
    ];

    return (
        <AuthenticatedLayout
            
        >
            <Head title={`Branch: ${branch.name}`} />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Branch Details</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Branch Details</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('branches.edit', branch.id)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                    >
                        <Edit className="w-5 h-5" />
                        <span>Edit Branch</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('branches.edit', branch.id)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                    >
                        <Edit className="w-5 h-5" />
                        <span>Edit Branch</span>
                    </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                    {/* Branch Hero Card */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                        <div className="p-8">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-6">
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm overflow-hidden">
                                        {branch.image ? (
                                            <img src={branch.image} className="w-full h-full object-cover" alt={branch.name} />
                                        ) : (
                                            <Building2 className="w-10 h-10 text-white" />
                                        )}
                                    </div>
                                    <div>
                                        <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-2">
                                            {branch.name}
                                        </h1>
                                        <div className="space-y-2">
                                            {branch.address && (
                                                <div className="flex items-center space-x-2 text-slate-700">
                                                    <MapPin className="w-4 h-4" />
                                                    <span>{branch.address}</span>
                                                </div>
                                            )}
                                            {branch.phone && (
                                                <div className="flex items-center space-x-2 text-slate-700">
                                                    <Phone className="w-4 h-4" />
                                                    <span>{branch.phone}</span>
                                                </div>
                                            )}
                                            {branch.email && (
                                                <div className="flex items-center space-x-2 text-slate-700">
                                                    <Mail className="w-4 h-4" />
                                                    <span>{branch.email}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="text-center p-4 rounded-lg bg-white backdrop-blur-sm border border-white/40">
                                        <div className="flex items-center justify-center mb-2">
                                            <GraduationCap className="w-6 h-6 text-indigo-600" />
                                        </div>
                                        <p className="text-xs text-slate-700 mb-1">Students</p>
                                        <p className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">
                                            {branch.students?.length || branch.students_count || 0}
                                        </p>
                                    </div>
                                    <div className="text-center p-4 rounded-lg bg-white backdrop-blur-sm border border-white/40">
                                        <div className="flex items-center justify-center mb-2">
                                            <Users className="w-6 h-6 text-green-600" />
                                        </div>
                                        <p className="text-xs text-slate-700 mb-1">Staff</p>
                                        <p className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">
                                            {branch.users?.length || branch.users_count || 0}
                                        </p>
                                    </div>
                                    <div className="text-center p-4 rounded-lg bg-white backdrop-blur-sm border border-white/40">
                                        <div className="flex items-center justify-center mb-2">
                                            <Car className="w-6 h-6 text-yellow-600" />
                                        </div>
                                        <p className="text-xs text-slate-700 mb-1">Vehicles</p>
                                        <p className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">
                                            {branch.vehicles?.length || branch.vehicles_count || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tabs Navigation */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                        <div className="border-b border-slate-200">
                            <nav className="flex -mb-px" aria-label="Tabs">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon;
                                    const isActive = activeTab === tab.id;
                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`
                                                flex items-center space-x-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                                                ${isActive
                                                    ? 'border-indigo-600 text-indigo-700 bg-white/60 font-semibold'
                                                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                                                }
                                            `}
                                        >
                                            <Icon className="w-5 h-5" />
                                            <span>{tab.name}</span>
                                            <span className={`
                                                ml-2 px-2 py-0.5 text-xs rounded-full font-semibold
                                                ${isActive
                                                    ? 'bg-indigo-100 text-indigo-800'
                                                    : 'bg-slate-100 text-slate-600'
                                                }
                                            `}>
                                                {tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </nav>
                        </div>

                        {/* Tab Content */}
                        <div className="p-6">
                            {/* Students Tab */}
                            {activeTab === 'students' && (
                                <div>
                                    {branch.students && branch.students.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-slate-200">
                                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Name</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">NIC</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Phone</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Status</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Balance</th>
                                                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-slate-200">
                                                    {branch.students.map((student) => (
                                                        <tr key={student.id} className="hover:bg-white/60 transition-colors">
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm font-medium text-slate-900">
                                                                    {student.full_name}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                                {student.nic || '-'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                                {student.phone || '-'}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                                    student.status === 'active' ? 'bg-green-100 text-green-800 border border-green-300' :
                                                                    student.status === 'completed' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                                                                    'bg-gray-100 text-gray-800 border border-gray-300'
                                                                }`}>
                                                                    {student.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                                                                {formatCurrency(student.balance || 0)}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                                <Link
                                                                    href={route('students.show', student.id)}
                                                                    className="text-blue-600 hover:text-blue-700"
                                                                >
                                                                    View
                                                                </Link>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-12">
                                            <GraduationCap className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                            <p className="text-slate-700">No students found in this branch.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Staff Tab */}
                            {activeTab === 'staff' && (
                                <div>
                                    {branch.users && branch.users.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-slate-200">
                                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Name</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Email</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Role</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-slate-200">
                                                    {branch.users.map((user) => (
                                                        <tr key={user.id} className="hover:bg-white/60 transition-colors">
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm font-medium text-slate-900">
                                                                    {user.name}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                                {user.email}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300">
                                                                    {user.is_super_admin ? 'Super Admin' : (user.role || 'Staff')}
                                                                </span>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-300">
                                                                    Active
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-12">
                                            <Users className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                            <p className="text-slate-700">No staff members found in this branch.</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Vehicles Tab */}
                            {activeTab === 'vehicles' && (
                                <div>
                                    <div className="mb-4 flex justify-end">
                                        <button
                                            onClick={() => setShowVehicleModal(true)}
                                            className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                                        >
                                            <Plus className="w-4 h-4" />
                                            <span>Add Vehicle</span>
                                        </button>
                                    </div>
                                    {branch.vehicles && branch.vehicles.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-slate-200">
                                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Vehicle Number</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Model</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Type</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Last Service</th>
                                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Status</th>
                                                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-slate-200">
                                                    {branch.vehicles.map((vehicle) => (
                                                        <tr key={vehicle.id} className="hover:bg-white/60 transition-colors">
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="text-sm font-medium text-slate-900">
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
                                                                <Link
                                                                    href={route('vehicles.show', vehicle.id)}
                                                                    className="text-blue-600 hover:text-blue-700"
                                                                >
                                                                    View
                                                                </Link>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="text-center py-12">
                                            <Car className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                            <p className="text-slate-700">No vehicles found in this branch.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
            </div>

            {/* Add Vehicle Modal */}
            {showVehicleModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                        {/* Background overlay */}
                        <div
                            className="fixed inset-0 transition-opacity bg-black/30 backdrop-blur-sm"
                            onClick={() => {
                                setShowVehicleModal(false);
                                resetVehicle();
                            }}
                        />

                        {/* Modal panel */}
                        <div className="inline-block align-bottom bg-white border border-slate-200 rounded-2xl text-left overflow-hidden shadow-sm transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-white/40">
                            <form onSubmit={(e) => {
                                e.preventDefault();
                                postVehicle(route('vehicles.store'), {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        setShowVehicleModal(false);
                                        resetVehicle();
                                        router.reload();
                                    },
                                });
                            }}>
                                <div className="px-6 pt-6 pb-4">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-lg font-semibold leading-6 text-slate-900">
                                            Add New Vehicle
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowVehicleModal(false);
                                                resetVehicle();
                                            }}
                                            className="text-slate-500 hover:text-slate-700"
                                        >
                                            <X className="w-6 h-6" />
                                        </button>
                                    </div>

                                    {/* Vehicle Number */}
                                    <div className="mb-4">
                                        <label htmlFor="vehicle_number" className="block text-sm font-medium text-slate-900 mb-2">
                                            Vehicle Number <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="vehicle_number"
                                            value={vehicleData.vehicle_number}
                                            onChange={(e) => setVehicleData('vehicle_number', e.target.value)}
                                            className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            required
                                        />
                                        {vehicleErrors.vehicle_number && (
                                            <p className="mt-1 text-sm text-red-600">{vehicleErrors.vehicle_number}</p>
                                        )}
                                    </div>

                                    {/* Model */}
                                    <div className="mb-4">
                                        <label htmlFor="model" className="block text-sm font-medium text-slate-900 mb-2">
                                            Model <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="model"
                                            value={vehicleData.model}
                                            onChange={(e) => setVehicleData('model', e.target.value)}
                                            className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            required
                                        />
                                        {vehicleErrors.model && (
                                            <p className="mt-1 text-sm text-red-600">{vehicleErrors.model}</p>
                                        )}
                                    </div>

                                    {/* Type */}
                                    <div className="mb-4">
                                        <label htmlFor="type" className="block text-sm font-medium text-slate-900 mb-2">
                                            Type <span className="text-red-600">*</span>
                                        </label>
                                        <select
                                            id="type"
                                            value={vehicleData.type}
                                            onChange={(e) => setVehicleData('type', e.target.value)}
                                            className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            required
                                        >
                                            <option value="Manual">Manual</option>
                                            <option value="Auto">Auto</option>
                                        </select>
                                        {vehicleErrors.type && (
                                            <p className="mt-1 text-sm text-red-600">{vehicleErrors.type}</p>
                                        )}
                                    </div>

                                    {/* Last Service Date */}
                                    <div className="mb-4">
                                        <label htmlFor="last_service_date" className="block text-sm font-medium text-slate-900 mb-2">
                                            Last Service Date
                                        </label>
                                        <input
                                            type="date"
                                            id="last_service_date"
                                            value={vehicleData.last_service_date}
                                            onChange={(e) => setVehicleData('last_service_date', e.target.value)}
                                            className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        />
                                        {vehicleErrors.last_service_date && (
                                            <p className="mt-1 text-sm text-red-600">{vehicleErrors.last_service_date}</p>
                                        )}
                                    </div>

                                    {/* Notes */}
                                    <div className="mb-4">
                                        <label htmlFor="notes" className="block text-sm font-medium text-slate-900 mb-2">
                                            Notes
                                        </label>
                                        <textarea
                                            id="notes"
                                            value={vehicleData.notes}
                                            onChange={(e) => setVehicleData('notes', e.target.value)}
                                            rows={3}
                                            className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                                        />
                                        {vehicleErrors.notes && (
                                            <p className="mt-1 text-sm text-red-600">{vehicleErrors.notes}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Modal Actions */}
                                <div className="px-6 py-4 bg-white border-t border-white/40 flex flex-row-reverse space-x-2 space-x-reverse">
                                    <button
                                        type="submit"
                                        disabled={vehicleProcessing}
                                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {vehicleProcessing ? 'Adding...' : 'Add Vehicle'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowVehicleModal(false);
                                            resetVehicle();
                                        }}
                                        className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all border border-white/40"
                                    >
                                        Cancel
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

