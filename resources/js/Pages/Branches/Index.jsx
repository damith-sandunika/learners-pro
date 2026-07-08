/**
 * Branches Index Page
 * 
 * Displays a list of all branches with glassmorphism styling.
 * Super admins see all branches, regular users see only their branch.
 * 
 * @package Resources\JS\Pages\Branches
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Building2, Users, GraduationCap, DollarSign, Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function BranchesIndex({ branches }) {
    const user = usePage().props.auth.user;
    const [deleteId, setDeleteId] = useState(null);

    /**
     * Format currency
     */
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    /**
     * Handle branch deletion
     */
    const handleDelete = (branchId) => {
        if (confirm('Are you sure you want to delete this branch? This action cannot be undone.')) {
            router.delete(route('branches.destroy', branchId), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Branches" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Branches</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Branches</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                            href={route('branches.create')}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Add New Branch</span>
                        </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={route('branches.create')}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Add New Branch</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="space-y-6">

                {/* Branches Grid */}
                {branches && branches.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {branches.map((branch) => (
                            <div
                                key={branch.id}
                                className="group relative overflow-hidden rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105"
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                <div className="relative p-6">
                                    {/* Branch Header */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm overflow-hidden">
                                                {branch.image ? (
                                                    <img src={branch.image} className="w-full h-full object-cover" alt={branch.name} />
                                                ) : (
                                                    <Building2 className="w-6 h-6 text-white" />
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                    {branch.name}
                                                </h3>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Branch Details */}
                                    <div className="space-y-3 mb-4">
                                        {branch.address && (
                                            <div className="flex items-start space-x-2">
                                                <p className="text-sm text-slate-700">
                                                    {branch.address}
                                                </p>
                                            </div>
                                        )}
                                        {branch.phone && (
                                            <div className="flex items-center space-x-2">
                                                <p className="text-sm text-slate-700">
                                                    📞 {branch.phone}
                                                </p>
                                            </div>
                                        )}
                                        {branch.email && (
                                            <div className="flex items-center space-x-2">
                                                <p className="text-sm text-slate-700">
                                                    ✉️ {branch.email}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Statistics */}
                                    <div className="grid grid-cols-3 gap-3 mb-4 pt-4 border-t border-slate-200">
                                        <div className="text-center">
                                            <div className="flex items-center justify-center mb-1">
                                                <GraduationCap className="w-4 h-4 text-indigo-600" />
                                            </div>
                                            <p className="text-xs text-slate-700">Students</p>
                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                {branch.students_count || 0}
                                            </p>
                                        </div>
                                        <div className="text-center">
                                            <div className="flex items-center justify-center mb-1">
                                                <Users className="w-4 h-4 text-green-600" />
                                            </div>
                                            <p className="text-xs text-slate-700">Staff</p>
                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                {branch.users_count || 0}
                                            </p>
                                        </div>
                                        <div className="text-center">
                                            <div className="flex items-center justify-center mb-1">
                                                <DollarSign className="w-4 h-4 text-yellow-600" />
                                            </div>
                                            <p className="text-xs text-slate-700">Payments</p>
                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                {branch.payments_count || 0}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center space-x-2 pt-4 border-t border-slate-200">
                                        <Link
                                            href={route('branches.show', branch.id)}
                                            className="flex-1 inline-flex items-center justify-center space-x-2 px-3 py-2 bg-white/60 hover:bg-white/70 rounded-lg text-sm font-medium text-slate-900 transition-all border border-white/40"
                                        >
                                            <Eye className="w-4 h-4" />
                                            <span>View</span>
                                        </Link>
                                        {user?.is_super_admin && (
                                            <>
                                                <Link
                                                    href={route('branches.edit', branch.id)}
                                                    className="flex-1 inline-flex items-center justify-center space-x-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm font-medium text-white transition-all"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                    <span>Edit</span>
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(branch.id)}
                                                    className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium text-white transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                        <Building2 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Branches Found</h3>
                        <p className="text-slate-700 mb-6">
                            {user?.is_super_admin 
                                ? 'Get started by creating your first branch.'
                                : 'No branches available.'}
                        </p>
                        {user?.is_super_admin && (
                            <Link
                                href={route('branches.create')}
                                className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Create First Branch</span>
                            </Link>
                        )}
                    </div>
                )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

