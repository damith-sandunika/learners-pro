/**
 * Expenses Index Page
 * 
 * Displays a list of all expenses with filters and Add Expense form.
 * 
 * @package Resources\JS\Pages\Expenses
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState, useMemo, useEffect } from 'react';
import { Plus, X, Trash2, Edit2, Filter, FileText, Car, User, Calendar, Building2 } from 'lucide-react';

export default function Index({ expenses, filters, categories, branches, vehicles, staff }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isSuperAdmin = user?.is_super_admin || false;
    const userBranchId = user?.branch_id || null;
    
    const [showAddModal, setShowAddModal] = useState(false);
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');
    const [categoryFilter, setCategoryFilter] = useState(filters?.category || '');
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');
    const [branchFilter, setBranchFilter] = useState(filters?.branch_id || '');
    const [staffFilter, setStaffFilter] = useState(filters?.staff_id || '');

    const { data, setData, post, processing, errors, reset } = useForm({
        branch_id: isSuperAdmin ? '' : (userBranchId || ''),
        category: '',
        amount: '',
        description: '',
        expense_date: new Date().toISOString().split('T')[0],
        vehicle_id: '',
        staff_id: '',
        reference_period: '',
    });

    // Filter vehicles by selected branch
    const filteredVehicles = useMemo(() => {
        if (!vehicles || !Array.isArray(vehicles)) return [];
        
        const selectedBranchId = data.branch_id || userBranchId;
        if (!selectedBranchId) return vehicles; // Show all if no branch selected (super admin)
        
        return vehicles.filter(vehicle => vehicle.branch_id == selectedBranchId);
    }, [data.branch_id, vehicles, userBranchId]);

    // Filter staff by selected branch
    const filteredStaff = useMemo(() => {
        if (!staff || !Array.isArray(staff)) return [];
        
        const selectedBranchId = data.branch_id || userBranchId;
        if (!selectedBranchId) return staff; // Show all if no branch selected (super admin)
        
        return staff.filter(member => member.branch_id == selectedBranchId);
    }, [data.branch_id, staff, userBranchId]);

    // Filter staff options for the filter dropdown based on selected branch filter
    const filterStaffOptions = useMemo(() => {
        if (!staff || !Array.isArray(staff)) return [];
        if (!branchFilter) return staff;
        return staff.filter(member => member.branch_id == branchFilter);
    }, [branchFilter, staff]);

    // Reset dependent fields when branch changes
    useEffect(() => {
        if (data.branch_id) {
            // Clear vehicle and staff selections when branch changes
            setData('vehicle_id', '');
            setData('staff_id', '');
        }
    }, [data.branch_id]);

    // Reset dependent fields when category changes
    useEffect(() => {
        setData('vehicle_id', '');
        setData('staff_id', '');
        setData('reference_period', '');
    }, [data.category]);

    /**
     * Handle filter form submission
     */
    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('expenses.index'), {
            category: categoryFilter || null,
            date_from: dateFrom || null,
            date_to: dateTo || null,
            search: searchQuery || null,
            branch_id: branchFilter || null,
            staff_id: staffFilter || null,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Handle add expense form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('expenses.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setShowAddModal(false);
                reset();
            },
        });
    };

    /**
     * Handle delete expense
     */
    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this expense?')) {
            router.delete(route('expenses.destroy', id), {
                preserveScroll: true,
            });
        }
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

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Expenses" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Expenses</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Expenses</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <button
                        onClick={() => setShowAddModal(true)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Expense</span>
                    </button>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <button
                        onClick={() => setShowAddModal(true)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Expense</span>
                    </button>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Filter Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <form onSubmit={handleFilter} className="p-6">
                        <div className="flex items-center space-x-2 mb-4">
                            <Filter className="w-5 h-5 text-slate-900" />
                            <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Filter Expenses</h3>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 sm:gap-4 items-end">
                            {isSuperAdmin && (
                                <div className="col-span-2 md:col-span-1">
                                    <label htmlFor="branch_filter" className="block text-sm font-bold text-slate-900 mb-2">
                                        Branch
                                    </label>
                                    <select
                                        id="branch_filter"
                                        value={branchFilter}
                                        onChange={(e) => {
                                            setBranchFilter(e.target.value);
                                            setStaffFilter('');
                                        }}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                    >
                                        <option value="" className="bg-white text-slate-900">All Branches</option>
                                        {branches && branches.map((branch) => (
                                            <option key={branch.id} value={branch.id} className="bg-white text-slate-900">
                                                {branch.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            
                            <div className="col-span-2 md:col-span-1">
                                <label htmlFor="staff_filter" className="block text-sm font-bold text-slate-900 mb-2">
                                    User / Staff
                                </label>
                                <select
                                    id="staff_filter"
                                    value={staffFilter}
                                    onChange={(e) => setStaffFilter(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                >
                                    <option value="" className="bg-white text-slate-900">All Users</option>
                                    {filterStaffOptions.map((member) => (
                                        <option key={member.id} value={member.id} className="bg-white text-slate-900">
                                            {member.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-span-2 md:col-span-1">
                                <label htmlFor="category" className="block text-sm font-bold text-slate-900 mb-2">
                                    Category
                                </label>
                                <select
                                    id="category"
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                >
                                    <option value="" className="bg-white text-slate-900">All Categories</option>
                                    {categories && categories.map((cat) => (
                                        <option key={cat} value={cat} className="bg-white text-slate-900">
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-span-1">
                                <label htmlFor="date_from" className="block text-sm font-bold text-slate-900 mb-2">
                                    From Date
                                </label>
                                <input
                                    type="date"
                                    id="date_from"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                />
                            </div>
                            <div className="col-span-1">
                                <label htmlFor="date_to" className="block text-sm font-bold text-slate-900 mb-2">
                                    To Date
                                </label>
                                <input
                                    type="date"
                                    id="date_to"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                />
                            </div>
                            <div className="col-span-2 md:col-span-1 flex items-end h-full mt-2 md:mt-0">
                                <button
                                    type="submit"
                                    className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                                >
                                    Filter
                                </button>
                            </div>
                        </div>
                        <div className="mt-4">
                            <label htmlFor="search" className="block text-sm font-bold text-slate-900 mb-2">
                                Search
                            </label>
                            <input
                                type="text"
                                id="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by description or category..."
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                            />
                        </div>
                    </form>
                </div>

                {/* Expenses Table */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Category</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Branch</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">User</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Added By</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Description</th>
                                    <th className="px-6 py-3 text-right text-xs font-bold text-slate-900 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {expenses.data && expenses.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <FileText className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-700 font-medium text-lg mb-1">No expenses found</p>
                                                <p className="text-slate-600 text-sm">Add your first expense to get started.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    expenses.data && expenses.data.map((expense) => (
                                        <tr key={expense.id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                                {formatDate(expense.expense_date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 border border-indigo-300">
                                                    {expense.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-medium">
                                                {expense.branch?.name || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-medium">
                                                {expense.staff?.name || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                                {expense.created_by?.name || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {formatCurrency(expense.amount)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-700">
                                                {expense.description || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleDelete(expense.id)}
                                                    className="text-red-600 hover:text-red-900 mr-3"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                            {expenses.data && expenses.data.length > 0 && (
                                <tfoot className="bg-slate-200/50 backdrop-blur-sm">
                                    <tr>
                                        <td colSpan="5" className="px-6 py-3 text-sm font-bold text-slate-900">
                                            Total Expenses
                                        </td>
                                        <td className="px-6 py-3 text-sm font-bold text-slate-900">
                                            {formatCurrency(expenses.data.reduce((sum, exp) => sum + parseFloat(exp.amount), 0))}
                                        </td>
                                        <td colSpan="2"></td>
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>

                    {/* Pagination */}
                    {expenses.links && expenses.links.length > 3 && (
                        <div className="px-6 py-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-700">
                                    Showing {expenses.from} to {expenses.to} of {expenses.total} expenses
                                </div>
                                <div className="flex space-x-2">
                                    {expenses.links.map((link, index) => (
                                        <button
                                            key={index}
                                            onClick={() => link.url && router.get(link.url)}
                                            disabled={!link.url}
                                            className={`px-3 py-1 rounded-lg text-sm font-medium ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white'
                                                    : link.url
                                                    ? 'bg-white/60 text-slate-900 border border-slate-300 hover:bg-white/80'
                                                    : 'bg-white text-slate-400 cursor-not-allowed'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Expense Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 transition-opacity bg-black/30" onClick={() => setShowAddModal(false)} />
                        
                        <div className="inline-block align-bottom bg-white border border-slate-200 rounded-2xl shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <div className="px-6 pt-6 pb-4">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Add Expense</h3>
                                    <button
                                        onClick={() => {
                                            setShowAddModal(false);
                                            reset();
                                        }}
                                        className="text-slate-400 hover:text-slate-600"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label htmlFor="expense_date" className="block text-sm font-bold text-slate-900 mb-2">
                                            Date <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            id="expense_date"
                                            value={data.expense_date}
                                            onChange={(e) => setData('expense_date', e.target.value)}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                            required
                                        />
                                        {errors.expense_date && (
                                            <p className="mt-1 text-sm text-red-600">{errors.expense_date}</p>
                                        )}
                                    </div>

                                    {/* Branch Selection (Super Admin Only) */}
                                    {isSuperAdmin && branches && (
                                        <div>
                                            <label htmlFor="branch_id" className="block text-sm font-bold text-slate-900 mb-2">
                                                <Building2 className="w-4 h-4 inline mr-2" />
                                                Branch <span className="text-red-600">*</span>
                                            </label>
                                            <select
                                                id="branch_id"
                                                value={data.branch_id}
                                                onChange={(e) => setData('branch_id', e.target.value)}
                                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                                required
                                            >
                                                <option value="" className="bg-white text-slate-900">Select Branch</option>
                                                {branches.map((branch) => (
                                                    <option key={branch.id} value={branch.id} className="bg-white text-slate-900">
                                                        {branch.name}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.branch_id && (
                                                <p className="mt-1 text-sm text-red-600">{errors.branch_id}</p>
                                            )}
                                        </div>
                                    )}

                                    <div>
                                        <label htmlFor="category" className="block text-sm font-bold text-slate-900 mb-2">
                                            Category <span className="text-red-600">*</span>
                                        </label>
                                        <select
                                            id="category"
                                            value={data.category}
                                            onChange={(e) => {
                                                setData('category', e.target.value);
                                                // Clear conditional fields when category changes
                                                setData('vehicle_id', '');
                                                setData('staff_id', '');
                                                setData('reference_period', '');
                                            }}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                            required
                                        >
                                            <option value="" className="bg-white text-slate-900">Select Category</option>
                                            {categories && categories.map((cat) => (
                                                <option key={cat} value={cat} className="bg-white text-slate-900">
                                                    {cat}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.category && (
                                            <p className="mt-1 text-sm text-red-600">{errors.category}</p>
                                        )}
                                    </div>

                                    {/* Vehicle Selection (Fuel/Service) */}
                                    {(data.category === 'Fuel' || data.category === 'Service') && (
                                        <div>
                                            <label htmlFor="vehicle_id" className="block text-sm font-bold text-slate-900 mb-2">
                                                <Car className="w-4 h-4 inline mr-2" />
                                                Vehicle <span className="text-red-600">*</span>
                                            </label>
                                            {isSuperAdmin && !data.branch_id ? (
                                                <p className="text-sm text-slate-600 italic">Please select a branch first to see vehicles.</p>
                                            ) : filteredVehicles.length > 0 ? (
                                                <select
                                                    id="vehicle_id"
                                                    value={data.vehicle_id}
                                                    onChange={(e) => setData('vehicle_id', e.target.value)}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                                    required
                                                >
                                                    <option value="" className="bg-white text-slate-900">Select Vehicle</option>
                                                    {filteredVehicles.map((vehicle) => (
                                                        <option key={vehicle.id} value={vehicle.id} className="bg-white text-slate-900">
                                                            {vehicle.vehicle_number} - {vehicle.model}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <p className="text-sm text-slate-600 italic">No vehicles available for the selected branch.</p>
                                            )}
                                            {errors.vehicle_id && (
                                                <p className="mt-1 text-sm text-red-600">{errors.vehicle_id}</p>
                                            )}
                                        </div>
                                    )}

                                    {/* Staff Selection (Salary) */}
                                    {data.category === 'Salary' && (
                                        <div>
                                            <label htmlFor="staff_id" className="block text-sm font-bold text-slate-900 mb-2">
                                                <User className="w-4 h-4 inline mr-2" />
                                                Staff Member <span className="text-red-600">*</span>
                                            </label>
                                            {isSuperAdmin && !data.branch_id ? (
                                                <p className="text-sm text-slate-600 italic">Please select a branch first to see staff members.</p>
                                            ) : filteredStaff.length > 0 ? (
                                                <select
                                                    id="staff_id"
                                                    value={data.staff_id}
                                                    onChange={(e) => setData('staff_id', e.target.value)}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                                    required
                                                >
                                                    <option value="" className="bg-white text-slate-900">Select Staff Member</option>
                                                    {filteredStaff.map((member) => (
                                                        <option key={member.id} value={member.id} className="bg-white text-slate-900">
                                                            {member.name} ({member.email})
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <p className="text-sm text-slate-600 italic">No staff members available for the selected branch.</p>
                                            )}
                                            {errors.staff_id && (
                                                <p className="mt-1 text-sm text-red-600">{errors.staff_id}</p>
                                            )}
                                        </div>
                                    )}

                                    {/* Reference Period (Rent/Bills) */}
                                    {(data.category === 'Rent' || data.category === 'Bills') && (
                                        <div>
                                            <label htmlFor="reference_period" className="block text-sm font-bold text-slate-900 mb-2">
                                                <Calendar className="w-4 h-4 inline mr-2" />
                                                Reference Period <span className="text-red-600">*</span>
                                            </label>
                                            <input
                                                type="month"
                                                id="reference_period"
                                                value={data.reference_period}
                                                onChange={(e) => setData('reference_period', e.target.value)}
                                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                                required
                                            />
                                            {errors.reference_period && (
                                                <p className="mt-1 text-sm text-red-600">{errors.reference_period}</p>
                                            )}
                                        </div>
                                    )}

                                    <div>
                                        <label htmlFor="amount" className="block text-sm font-bold text-slate-900 mb-2">
                                            Amount <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            id="amount"
                                            step="0.01"
                                            min="0"
                                            value={data.amount}
                                            onChange={(e) => setData('amount', e.target.value)}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                            placeholder="0.00"
                                            required
                                        />
                                        {errors.amount && (
                                            <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="description" className="block text-sm font-bold text-slate-900 mb-2">
                                            Description
                                        </label>
                                        <textarea
                                            id="description"
                                            value={data.description}
                                            onChange={(e) => setData('description', e.target.value)}
                                            rows={3}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm resize-none"
                                            placeholder="Optional description..."
                                        />
                                        {errors.description && (
                                            <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowAddModal(false);
                                                reset();
                                            }}
                                            className="px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {processing ? 'Adding...' : 'Add Expense'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

