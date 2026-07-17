/**
 * Users Index Page (Staff Management)
 * 
 * Displays a list of all staff members and users.
 * 
 * @package Resources\JS\Pages\Users
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Users, Plus, Edit, Trash2, Search } from 'lucide-react';

export default function Index({ users, filters, branches }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [search, setSearch] = useState(filters?.search || '');
    const [roleFilter, setRoleFilter] = useState(filters?.role || '');
    const [branchFilter, setBranchFilter] = useState(filters?.branch_id || '');

    /**
     * Handle search form submission
     */
    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('users.index'), {
            search: search || null,
            role: roleFilter || null,
            branch_id: branchFilter || null,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Handle user deletion
     */
    const handleDelete = (userId) => {
        if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            router.delete(route('users.destroy', userId), {
                preserveScroll: true,
            });
        }
    };

    /**
     * Format role display
     */
    const formatRole = (role) => {
        if (!role) return 'Staff';
        return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    };

    /**
     * Get role badge color
     */
    const getRoleColor = (role) => {
        const colors = {
            super_admin: 'bg-purple-100 text-purple-800 border border-purple-300',
            branch_admin: 'bg-blue-100 text-blue-800 border border-blue-300',
            instructor: 'bg-green-100 text-green-800 border border-green-300',
            receptionist: 'bg-yellow-100 text-yellow-800 border border-yellow-300',
        };
        return colors[role] || 'bg-gray-100 text-gray-800 border border-gray-300';
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Staff Management" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Staff Management</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Staff Management</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                            href={route('users.create')}
                            className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                        >
                            <Plus className="w-4 h-4 md:w-5 md:h-5" />
                            <span className="hidden sm:inline">Add New Staff</span>
                            <span className="sm:hidden">Add Staff</span>
                        </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={route('users.create')}
                            className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                        >
                            <Plus className="w-4 h-4 md:w-5 md:h-5" />
                            <span className="hidden sm:inline">Add New Staff</span>
                            <span className="sm:hidden">Add Staff</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-4 md:space-y-6">
                {/* Search and Filter Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <form onSubmit={handleSearch} className="p-4 md:p-6">
                        <div className={`grid grid-cols-2 gap-2 sm:gap-4 ${user?.is_saas_admin ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
                            {/* Search Input */}
                            <div>
                                <label htmlFor="search" className="block text-sm font-bold text-slate-900 mb-2">
                                    Search (Name, Email)
                                </label>
                                <input
                                    type="text"
                                    id="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search staff..."
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                />
                            </div>

                            {/* Branch Filter (Super Admin Only) */}
                            {user?.is_saas_admin && branches && (
                                <div>
                                    <label htmlFor="branch_id" className="block text-sm font-bold text-slate-900 mb-2">
                                        Branch
                                    </label>
                                    <select
                                        id="branch_id"
                                        value={branchFilter}
                                        onChange={(e) => setBranchFilter(e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    >
                                        <option value="" className="bg-white text-slate-900">All Branches</option>
                                        {branches.map((branch) => (
                                            <option key={branch.id} value={branch.id} className="bg-white text-slate-900">
                                                {branch.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Role Filter */}
                            <div>
                                <label htmlFor="role" className="block text-sm font-bold text-slate-900 mb-2">
                                    Role
                                </label>
                                <select
                                    id="role"
                                    value={roleFilter}
                                    onChange={(e) => setRoleFilter(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                >
                                    <option value="" className="bg-white text-slate-900">All Roles</option>
                                    <option value="saas_admin" className="bg-white text-slate-900">Super Admin</option>
                                    <option value="branch_admin" className="bg-white text-slate-900">Branch Admin</option>
                                    <option value="instructor" className="bg-white text-slate-900">Instructor</option>
                                    <option value="receptionist" className="bg-white text-slate-900">Receptionist</option>
                                </select>
                            </div>

                            {/* Search Button */}
                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    className="w-full px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                                >
                                    <Search className="w-4 h-4 inline mr-2" />
                                    Search
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Users Table */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Name</th>
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Email</th>
                                    {user?.is_saas_admin && (
                                        <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Branch</th>
                                    )}
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Role</th>
                                    <th className="px-3 py-2 md:px-6 md:py-3 text-right text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {users.data && users.data.length > 0 ? (
                                    users.data.map((staffUser) => (
                                        <tr key={staffUser.id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap">
                                                <div className="text-xs md:text-sm font-medium text-slate-900">
                                                    {staffUser.name}
                                                </div>
                                            </td>
                                            <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-700">
                                                {staffUser.role === 'instructor' ? <span className="text-slate-400 italic">N/A</span> : staffUser.email}
                                            </td>
                                            {user?.is_saas_admin && (
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-700">
                                                    {staffUser.branch?.name || '-'}
                                                </td>
                                            )}
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(staffUser.role)}`}>
                                                    {formatRole(staffUser.role)}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-right text-xs md:text-sm font-medium">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <Link
                                                        href={route('users.edit', staffUser.id)}
                                                        className="text-indigo-600 hover:text-indigo-700"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </Link>
                                                    {user?.is_saas_admin && (
                                                        <button
                                                            onClick={() => handleDelete(staffUser.id)}
                                                            className="text-red-600 hover:text-red-700"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={user?.is_saas_admin ? 5 : 4} className="px-3 py-8 md:px-6 md:py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <Users className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-700 font-medium text-lg mb-1">No staff members found</p>
                                                <p className="text-slate-600 text-sm">Add a staff member to get started.</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {users.links && users.links.length > 3 && (
                        <div className="px-3 py-3 md:px-6 md:py-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-700">
                                    Showing {users.from} to {users.to} of {users.total} results
                                </div>
                                <div className="flex space-x-2">
                                    {users.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 text-sm rounded-lg transition-all ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'bg-white/60 text-slate-700 hover:bg-white/80 border border-white/40'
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
        </AuthenticatedLayout>
    );
}
