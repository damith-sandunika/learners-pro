/**
 * Students Index Page
 * 
 * Displays a list of all students with search and filter capabilities.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { GraduationCap, Trash2, User } from 'lucide-react';
import DeleteConfirmationModal from '@/Components/DeleteConfirmationModal';

/**
 * Get profile picture URL or default icon
 */
const getProfilePictureUrl = (profilePicture) => {
    if (profilePicture) {
        return `/storage/${profilePicture}`;
    }
    return null;
};

export default function Index({ students, filters, branches }) {
    const user = usePage().props.auth.user;
    const [search, setSearch] = useState(filters?.search || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [branchFilter, setBranchFilter] = useState(filters?.branch_id || '');
    const [licenseCategoryFilter, setLicenseCategoryFilter] = useState(filters?.license_category || '');
    const [sortBy, setSortBy] = useState(filters?.sort_by || 'created_at');
    const [sortOrder, setSortOrder] = useState(filters?.sort_order || 'desc');
    const [deleteStudentId, setDeleteStudentId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // License categories for filter
    const licenseCategories = ['A', 'A1', 'B', 'B1', 'C', 'C1', 'CE', 'D', 'DE', 'G'];

    /**
     * Handle search form submission
     */
    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('students.index'), {
            search: search || null,
            status: statusFilter || null,
            branch_id: branchFilter || null,
            license_category: licenseCategoryFilter || null,
            sort_by: sortBy,
            sort_order: sortOrder,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Handle column sorting
     */
    const handleSort = (column) => {
        const newOrder = sortBy === column && sortOrder === 'asc' ? 'desc' : 'asc';
        setSortBy(column);
        setSortOrder(newOrder);
        router.get(route('students.index'), {
            search: search || null,
            status: statusFilter || null,
            branch_id: branchFilter || null,
            license_category: licenseCategoryFilter || null,
            sort_by: column,
            sort_order: newOrder,
        }, {
            preserveState: true,
            replace: true,
        });
    };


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
     * Get status badge color
     */
    const getStatusColor = (status) => {
        const colors = {
            active: 'bg-green-100 text-green-800 border border-green-300',
            inactive: 'bg-gray-100 text-gray-800 border border-gray-300',
            completed: 'bg-blue-100 text-blue-800 border border-blue-300',
            suspended: 'bg-red-100 text-red-800 border border-red-300',
        };
        return colors[status] || colors.inactive;
    };

    /**
     * Get payment status badge (based on balance)
     */
    const getPaymentStatusBadge = (balance) => {
        if (balance <= 0) {
            return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-300">Paid</span>;
        }
        return <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 border border-red-300">Balance Pending</span>;
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Students" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Students</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Students</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                            href={route('students.create')}
                            className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 focus:bg-blue-700 active:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                        >
                            Register New Student
                        </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                            href={route('students.create')}
                            className="inline-flex items-center px-4 py-2 bg-blue-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 focus:bg-blue-700 active:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition ease-in-out duration-150"
                        >
                            Register New Student
                        </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                    {/* Search and Filter Section */}
                    <div className="mb-6 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                        <form onSubmit={handleSearch} className="p-6">
                            <div className={`grid grid-cols-2 gap-2 sm:gap-4 ${user?.is_super_admin ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}>
                                {/* Search Input */}
                                <div>
                                    <label htmlFor="search" className="block text-sm font-bold text-slate-900 mb-2">
                                        Search (Index, Name, NIC, Phone)
                                    </label>
                                    <input
                                        type="text"
                                        id="search"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search students..."
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    />
                                </div>

                                {/* Branch Filter (Super Admin Only) */}
                                {user?.is_super_admin && branches && (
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
                                            <option value="">All Branches</option>
                                            {branches.map((branch) => (
                                                <option key={branch.id} value={branch.id} className="bg-white text-slate-900">
                                                    {branch.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}

                                {/* License Category Filter */}
                                <div>
                                    <label htmlFor="license_category" className="block text-sm font-bold text-slate-900 mb-2">
                                        License Category
                                    </label>
                                    <select
                                        id="license_category"
                                        value={licenseCategoryFilter}
                                        onChange={(e) => setLicenseCategoryFilter(e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    >
                                        <option value="">All Categories</option>
                                        {licenseCategories.map((category) => (
                                            <option key={category} value={category} className="bg-white text-slate-900">
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Status Filter */}
                                <div>
                                    <label htmlFor="status" className="block text-sm font-bold text-slate-900 mb-2">
                                        Status
                                    </label>
                                    <select
                                        id="status"
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    >
                                        <option value="">All Statuses</option>
                                        <option value="active" className="bg-white text-slate-900">Active</option>
                                        <option value="inactive" className="bg-white text-slate-900">Inactive</option>
                                        <option value="completed" className="bg-white text-slate-900">Completed</option>
                                        <option value="suspended" className="bg-white text-slate-900">Suspended</option>
                                    </select>
                                </div>

                                {/* Search Button */}
                                <div className="flex items-end">
                                    <button
                                        type="submit"
                                        className="w-full px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                                    >
                                        Search
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Students Table */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                    <tr>
                                        <th 
                                            className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider cursor-pointer hover:bg-slate-200/70 transition-colors font-bold"
                                            onClick={() => handleSort('full_name')}
                                        >
                                            <div className="flex items-center">
                                                Name
                                                {sortBy === 'full_name' && (
                                                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                                                )}
                                            </div>
                                        </th>
                                        <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">
                                            NIC
                                        </th>
                                        <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">
                                            Phone
                                        </th>
                                        {user?.is_super_admin && (
                                            <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">
                                                Branch
                                            </th>
                                        )}
                                        <th 
                                            className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider cursor-pointer hover:bg-slate-200/70 transition-colors font-bold"
                                            onClick={() => handleSort('license_category')}
                                        >
                                            <div className="flex items-center">
                                                License Category
                                                {sortBy === 'license_category' && (
                                                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                                                )}
                                            </div>
                                        </th>
                                        <th 
                                            className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider cursor-pointer hover:bg-slate-200/70 transition-colors font-bold"
                                            onClick={() => handleSort('package_price')}
                                        >
                                            <div className="flex items-center">
                                                Package Price
                                                {sortBy === 'package_price' && (
                                                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                                                )}
                                            </div>
                                        </th>
                                        <th 
                                            className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider cursor-pointer hover:bg-slate-200/70 transition-colors font-bold"
                                            onClick={() => handleSort('balance')}
                                        >
                                            <div className="flex items-center">
                                                Balance
                                                {sortBy === 'balance' && (
                                                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                                                )}
                                            </div>
                                        </th>
                                        <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">
                                            Payment Status
                                        </th>
                                        <th 
                                            className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider cursor-pointer hover:bg-slate-200/70 transition-colors font-bold"
                                            onClick={() => handleSort('status')}
                                        >
                                            <div className="flex items-center">
                                                Status
                                                {sortBy === 'status' && (
                                                    <span className="ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>
                                                )}
                                            </div>
                                        </th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {students.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={user?.is_super_admin ? 10 : 9} className="px-3 py-8 md:px-6 md:py-12 text-center">
                                                <div className="flex flex-col items-center justify-center">
                                                    <GraduationCap className="w-16 h-16 text-slate-400 mb-4" />
                                                    <p className="text-slate-700 font-medium text-lg mb-1">No students found</p>
                                                    <p className="text-slate-600 text-sm">Register a new student to get started.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        students.data.map((student) => {
                                            const profilePicUrl = getProfilePictureUrl(student.profile_picture);
                                            return (
                                            <tr key={student.id} className="hover:bg-white/60 transition-colors">
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm">
                                                    <div className="flex items-center space-x-3">
                                                        {profilePicUrl ? (
                                                            <img
                                                                src={profilePicUrl}
                                                                alt={student.full_name}
                                                                className="w-10 h-10 rounded-full object-cover border-2 border-slate-300 shadow-sm"
                                                                onError={(e) => {
                                                                    e.target.style.display = 'none';
                                                                    e.target.nextSibling.style.display = 'flex';
                                                                }}
                                                            />
                                                        ) : null}
                                                        <div
                                                            className={`${profilePicUrl ? 'hidden' : 'flex'} items-center justify-center w-10 h-10 rounded-full bg-slate-200 border-2 border-slate-300 shadow-sm`}
                                                        >
                                                            <User className="w-6 h-6 text-slate-600" />
                                                        </div>
                                                        <div className="text-sm font-medium text-slate-900">
                                                            {student.full_name}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-700">
                                                    {student.nic || '-'}
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-700">
                                                    {student.phone || '-'}
                                                </td>
                                                {user?.is_super_admin && (
                                                    <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-700">
                                                        {student.branch?.name || '-'}
                                                    </td>
                                                )}
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-700">
                                                    {student.license_category || '-'}
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm text-slate-900 font-medium">
                                                    {formatCurrency(student.package_price)}
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm">
                                                    <span className={`text-sm font-medium ${
                                                        student.balance > 0 
                                                            ? 'text-red-600' 
                                                            : 'text-green-600'
                                                    }`}>
                                                        {formatCurrency(student.balance)}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm">
                                                    {getPaymentStatusBadge(student.balance)}
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-xs md:text-sm">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(student.status)}`}>
                                                        {student.status}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2 md:px-6 md:py-4 whitespace-nowrap text-right text-xs md:text-sm font-medium">
                                                    <div className="flex items-center justify-end space-x-2">
                                                        <Link
                                                            href={route('students.show', student.id)}
                                                            className="text-blue-600 hover:text-blue-700 font-bold"
                                                        >
                                                            {user?.is_instructor ? 'View Profile' : 'View'}
                                                        </Link>
                                                        {/* Hide Edit and Delete for instructors */}
                                                        {!(user?.is_instructor) && (
                                                            <>
                                                                <span className="text-slate-400">|</span>
                                                                <Link
                                                                    href={route('students.edit', student.id)}
                                                                    className="text-indigo-600 hover:text-indigo-700 font-bold"
                                                                >
                                                                    Edit
                                                                </Link>
                                                                {/* Show Delete button only for super_admin or branch_manager */}
                                                                {(user?.is_super_admin || user?.is_branch_manager) && (
                                                                    <>
                                                                        <span className="text-slate-400">|</span>
                                                                        <button
                                                                            onClick={() => {
                                                                                setDeleteStudentId(student.id);
                                                                                setShowDeleteModal(true);
                                                                            }}
                                                                            className="text-red-600 hover:text-red-700 font-bold inline-flex items-center space-x-1"
                                                                        >
                                                                            <Trash2 className="w-3 h-3" />
                                                                            <span>Delete</span>
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {students.links && students.links.length > 3 && (
                            <div className="px-6 py-4 border-t border-slate-200">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-slate-700">
                                        Showing {students.from} to {students.to} of {students.total} results
                                    </div>
                                    <div className="flex space-x-2">
                                        {students.links.map((link, index) => (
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

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeleteStudentId(null);
                }}
                onConfirm={() => {
                    setDeleting(true);
                    router.delete(route('students.destroy', deleteStudentId), {
                        preserveScroll: true,
                        onSuccess: () => {
                            setShowDeleteModal(false);
                            setDeleteStudentId(null);
                            setDeleting(false);
                        },
                        onError: () => {
                            setDeleting(false);
                        },
                    });
                }}
                title="Delete Student"
                message={`Are you sure you want to delete this student? All associated data (payments, sessions, documents) will be permanently deleted.`}
                itemName="student"
                processing={deleting}
            />
        </AuthenticatedLayout>
    );
}

