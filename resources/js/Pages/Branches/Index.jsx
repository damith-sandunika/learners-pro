import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Building2, Users, GraduationCap, Car, Plus, Eye, Edit, Trash2, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';

export default function BranchesIndex({ branches }) {
    const user = usePage().props.auth.user;
    const [deleteId, setDeleteId] = useState(null);

    const handleDelete = (branchId) => {
        if (confirm('Are you sure you want to delete this branch? This action cannot be undone.')) {
            router.delete(route('branches.destroy', branchId), {
                preserveScroll: true,
            });
        }
    };

    const addBtn = (
        <Link
            href={route('branches.create')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
        >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Branch</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Branches Management"
            pageSubtitle="Manage company driving school branches"
            headerActions={addBtn}
        >
            <Head title="Branches" />

            <div>
                <div>
                    {branches && branches.length > 0 ? (
                        <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[11px] uppercase tracking-wider font-bold">
                                            <th className="px-3.5 py-2.5">Branch Details</th>
                                            <th className="px-3.5 py-2.5 text-center">Staff</th>
                                            <th className="px-3.5 py-2.5 text-center">Students</th>
                                            <th className="px-3.5 py-2.5 text-center">Vehicles</th>
                                            <th className="px-3.5 py-2.5 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {branches.map((branch) => (
                                            <tr key={branch.id} className="hover:bg-slate-50/70 transition-colors">
                                                <td className="px-3.5 py-2.5">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xs shrink-0">
                                                            <Building2 className="w-4 h-4 text-white" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-xs font-bold text-slate-900">{branch.name}</h3>
                                                            {branch.address && (
                                                                <div className="flex items-center text-slate-500 text-[11px] mt-0.5">
                                                                    <MapPin className="w-3 h-3 mr-1" />
                                                                    {branch.address}
                                                                </div>
                                                            )}
                                                            {branch.phone && (
                                                                <div className="flex items-center text-slate-500 text-[11px]">
                                                                    <Phone className="w-3 h-3 mr-1" />
                                                                    {branch.phone}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-50 text-green-700 font-bold border border-green-100">
                                                        <Users className="w-4 h-4 mr-1.5" />
                                                        {branch.users_count || 0}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-100">
                                                        <GraduationCap className="w-4 h-4 mr-1.5" />
                                                        {branch.students_count || 0}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-orange-50 text-orange-700 font-bold border border-orange-100">
                                                        <Car className="w-4 h-4 mr-1.5" />
                                                        {branch.vehicles_count || 0}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end space-x-2">
                                                        {user?.is_saas_admin && (
                                                            <>
                                                                <Link
                                                                    href={route('branches.edit', branch.id)}
                                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors border border-transparent hover:border-indigo-100"
                                                                    title="Edit Branch"
                                                                >
                                                                    <Edit className="w-4 h-4" />
                                                                </Link>
                                                                <button
                                                                    onClick={() => handleDelete(branch.id)}
                                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                                                    title="Delete Branch"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                            <Building2 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Branches Found</h3>
                            <p className="text-slate-700 mb-6">
                                {user?.is_saas_admin 
                                    ? 'Get started by creating your first branch.'
                                    : 'No branches available.'}
                            </p>
                            {user?.is_saas_admin && (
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
        </AuthenticatedLayout>
    );
}
