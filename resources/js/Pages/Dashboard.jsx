/**
 * Dashboard Page - Glassmorphism Design
 * 
 * Super Admin Dashboard with glassmorphism aesthetic.
 * Shows global statistics, revenue charts, and branch performance.
 * 
 * @package Resources\JS\Pages
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Building2, GraduationCap, DollarSign, UserPlus, Users, Loader2, AlertTriangle, Car, TrendingUp, TrendingDown, Circle, Eye } from 'lucide-react';
import { Link } from '@inertiajs/react';
import VehicleAlertDetailModal from '@/Components/VehicleAlertDetailModal';
import BranchCloseModal from '@/Components/BranchCloseModal';
import { toast } from 'react-toastify';
import axios from 'axios';

export default function Dashboard({ stats, isSuperAdmin, userRole, revenueLast7Days, recentActivity, monthlyRevenue, studentEnrollments, revenueChartData, enrollmentChartData, revenueTimeRange: initialRevenueTimeRange = 'last_week', enrollmentTimeRange: initialEnrollmentTimeRange = 'last_6_months', expiringVehicles = [], selectedBranchId = null, branches = [] }) {
    // Fallback to studentEnrollments if enrollmentChartData is not provided (for backwards compatibility)
    const displayEnrollmentData = enrollmentChartData || studentEnrollments || [];
    const [revenueTimeRange, setRevenueTimeRange] = useState(initialRevenueTimeRange);
    const [enrollmentTimeRange, setEnrollmentTimeRange] = useState(initialEnrollmentTimeRange);
    const [isLoadingRevenue, setIsLoadingRevenue] = useState(false);
    const [isLoadingEnrollment, setIsLoadingEnrollment] = useState(false);
    const [selectedAlert, setSelectedAlert] = useState(null);
    const [showAlertModal, setShowAlertModal] = useState(false);

    // Branch Close Modal State
    const [showCloseModal, setShowCloseModal] = useState(false);
    const [closeData, setCloseData] = useState(null);
    const [isLoadingCloseData, setIsLoadingCloseData] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isAdmin = user?.is_super_admin || user?.is_branch_manager || false;

    /**
     * Handle revenue chart time range change
     */
    const handleRevenueTimeRangeChange = (e) => {
        const range = e.target.value;
        if (range === revenueTimeRange) return;

        setIsLoadingRevenue(true);
        setRevenueTimeRange(range);

        router.get(route('dashboard'), {
            revenue_time_range: range,
            enrollment_time_range: enrollmentTimeRange,
            branch_id: selectedBranchId,
        }, {
            preserveState: true,
            only: ['revenueChartData', 'revenueTimeRange', 'stats'], // Include stats to update expense/profit cards
            onFinish: () => {
                setIsLoadingRevenue(false);
            },
        });
    };

    /**
     * Handle enrollment chart time range change
     */
    const handleEnrollmentTimeRangeChange = (e) => {
        const range = e.target.value;
        if (range === enrollmentTimeRange) return;

        setIsLoadingEnrollment(true);
        setEnrollmentTimeRange(range);

        router.get(route('dashboard'), {
            revenue_time_range: revenueTimeRange,
            enrollment_time_range: range,
            branch_id: selectedBranchId,
        }, {
            preserveState: true,
            only: ['enrollmentChartData', 'enrollmentTimeRange'],
            onFinish: () => {
                setIsLoadingEnrollment(false);
            },
        });
    };

    /**
     * Handle branch filter change
     */
    const handleBranchChange = (e) => {
        const branchId = e.target.value;
        router.get(route('dashboard'), {
            revenue_time_range: revenueTimeRange,
            enrollment_time_range: enrollmentTimeRange,
            branch_id: branchId || null,
        }, {
            preserveState: true,
            only: ['stats', 'revenueChartData', 'enrollmentChartData', 'selectedBranchId'],
        });
    };

    /**
     * Get X-axis data key based on time range
     */
    const getRevenueXAxisKey = () => {
        if (revenueTimeRange === 'today' || revenueTimeRange === 'yesterday') {
            return 'label'; // Hours
        } else if (revenueTimeRange === 'last_6_months' || revenueTimeRange === 'last_year') {
            return 'monthShort'; // Month abbreviation
        }
        return 'label'; // Dates
    };

    /**
     * Get enrollment X-axis data key based on time range
     */
    const getEnrollmentXAxisKey = () => {
        if (enrollmentTimeRange === 'today' || enrollmentTimeRange === 'yesterday') {
            return 'label'; // Hours
        } else if (enrollmentTimeRange === 'last_6_months' || enrollmentTimeRange === 'last_year') {
            return 'monthShort'; // Month abbreviation
        }
        return 'label'; // Dates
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
     * Handle branch system close preview
     */
    const handleSystemCloseClick = async () => {
        setShowCloseModal(true);
        setIsLoadingCloseData(true);
        setCloseData(null);

        try {
            const response = await axios.get(route('system.close.preview'));
            setCloseData(response.data);
        } catch (error) {
            console.error("Failed to fetch close data", error);
            toast.error("Failed to fetch summary data.");
        } finally {
            setIsLoadingCloseData(false);
        }
    };

    /**
     * Handle confirm close branch
     */
    const handleConfirmClose = () => {
        setIsClosing(true);
        router.post(route('system.close'), {}, {
            onSuccess: () => {
                setIsClosing(false);
                setShowCloseModal(false);
                toast.success('Branch closed successfully. Summary emailed.');
            },
            onError: (errors) => {
                setIsClosing(false);
                toast.error('Failed to close branch. ' + (errors.error || ''));
            }
        });
    };

    // Determine which stats to display
    const displayStats = isSuperAdmin ? {
        totalBranches: stats?.total_branches || 0,
        totalStudents: stats?.total_students || 0,
        totalRevenue: stats?.total_revenue || 0,
        pendingPayments: stats?.pending_payments || 0,
        revenueData: stats?.revenue_last_30_days || [],
        branchPerformance: stats?.branch_performance || [],
    } : {
        totalStudents: stats?.total_students || 0,
        totalStaff: stats?.total_staff || 0,
        revenueToday: stats?.revenue_today || 0,
        pendingPayments: stats?.pending_payments_total || 0,
        totalExpenses: stats?.total_expenses || 0,
        netProfit: stats?.net_profit || 0,
        cashBalance: stats?.cash_balance || 0,
        recentStudents: stats?.recent_students || [],
        revenueData: revenueLast7Days || [],
    };

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Dashboard Overview</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">System Analytics & Performance</p>
                    
                    {isSuperAdmin && branches && branches.length > 0 && (
                        <div className="mt-4 max-w-xs">
                            <select
                                value={selectedBranchId || ''}
                                onChange={handleBranchChange}
                                className="w-full text-sm font-semibold rounded-lg border-slate-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                            >
                                <option value="">All Branches</option>
                                {branches.map((branch) => (
                                    <option key={branch.id} value={branch.id}>
                                        {branch.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        {/* Beautiful Add New Button as requested */}
                    {(userRole === 'branch_manager' || isSuperAdmin) && (
                        <Link
                            href={route('students.create')}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center space-x-2"
                        >
                            <UserPlus className="w-4 h-4" />
                            <span>Add Student</span>
                        </Link>
                    )}
                    
                    {!isSuperAdmin && userRole === 'branch_manager' && (
                        <button
                            onClick={handleSystemCloseClick}
                            className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:from-red-600 hover:to-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 flex items-center space-x-2"
                        >
                            <AlertTriangle className="w-4 h-4" />
                            <span>Branch Close</span>
                        </button>
                    )}
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        {/* Beautiful Add New Button as requested */}
                    {(userRole === 'branch_manager' || isSuperAdmin) && (
                        <Link
                            href={route('students.create')}
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center space-x-2"
                        >
                            <UserPlus className="w-4 h-4" />
                            <span>Add Student</span>
                        </Link>
                    )}
                    
                    {!isSuperAdmin && userRole === 'branch_manager' && (
                        <button
                            onClick={handleSystemCloseClick}
                            className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 hover:from-red-600 hover:to-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 flex items-center space-x-2"
                        >
                            <AlertTriangle className="w-4 h-4" />
                            <span>Branch Close</span>
                        </button>
                    )}
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Maintenance Alerts - TOP ROW (Priority) */}
                {expiringVehicles && expiringVehicles.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                                    <AlertTriangle className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Maintenance Alerts</h2>
                                    <p className="text-[10px] sm:text-xs text-slate-700">Expiring within 14 days</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {expiringVehicles
                                .filter(item => item && item.expiry_info && item.expiry_info.length > 0)
                                .map((item, index) => {
                                    const expiry = item.expiry_info[0];
                                    const days = expiry?.days_until_expiry || 0;
                                    let statusColor, statusIcon;

                                    if (days <= 1) {
                                        statusColor = 'text-red-600';
                                        statusIcon = <Circle className="w-2 h-2 fill-red-600" />;
                                    } else if (days <= 3) {
                                        statusColor = 'text-orange-600';
                                        statusIcon = <Circle className="w-2 h-2 fill-orange-600" />;
                                    } else if (days <= 7) {
                                        statusColor = 'text-yellow-600';
                                        statusIcon = <Circle className="w-2 h-2 fill-yellow-600" />;
                                    } else {
                                        statusColor = 'text-blue-600';
                                        statusIcon = <Circle className="w-2 h-2 fill-blue-600" />;
                                    }

                                    return (
                                        <div
                                            key={`${item.vehicle?.id || index}`}
                                            className="flex items-center justify-between py-2 px-3 rounded-lg bg-white hover:bg-white/60 border border-slate-300 transition-all"
                                        >
                                            <div className="flex items-center space-x-2 flex-1 min-w-0">
                                                <div className={statusColor}>
                                                    {statusIcon}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-slate-900 truncate">
                                                        {item.vehicle?.vehicle_number || 'N/A'}
                                                    </p>
                                                    <p className="text-xs text-slate-700 truncate">
                                                        {expiry?.label || 'Unknown'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="ml-2 flex items-center space-x-2">
                                                <span className={`text-xs font-bold ${statusColor}`}>
                                                    {days}d
                                                </span>
                                                <button
                                                    onClick={() => {
                                                        setSelectedAlert(item);
                                                        setShowAlertModal(true);
                                                    }}
                                                    className="p-1 rounded hover:bg-white/60 transition-all"
                                                    title="View Details"
                                                >
                                                    <Eye className="w-4 h-4 text-slate-900" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </div>
                )}

                {/* Stat Cards - Second Row */}
                <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                    {/* Total Branches Card (Super Admin) or Total Students (Regular) */}
                    {isSuperAdmin ? (
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                                        <Building2 className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Total Branches</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{displayStats.totalBranches}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                                        <GraduationCap className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Total Students</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{displayStats.totalStudents}</p>
                            </div>
                        </div>
                    )}

                    {/* Total Students (Super Admin) or Revenue Today (Regular) */}
                    {isSuperAdmin ? (
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-sm">
                                        <GraduationCap className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Total Students</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{displayStats.totalStudents}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-sm">
                                        <DollarSign className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Revenue Today</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{formatCurrency(displayStats.revenueToday)}</p>
                            </div>
                        </div>
                    )}

                    {/* Total Revenue (Super Admin) or Revenue This Month (Regular) */}
                    {isSuperAdmin ? (
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-orange-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center shadow-sm">
                                        <DollarSign className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Total Revenue</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{formatCurrency(displayStats.totalRevenue)}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-orange-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center shadow-sm">
                                        <Users className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Total Staff</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{displayStats.totalStaff}</p>
                            </div>
                        </div>
                    )}

                    {/* Today's Registrations (Super Admin) or Pending Payments (Regular) */}
                    {isSuperAdmin ? (
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-sm">
                                        <UserPlus className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Pending Payments</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{formatCurrency(displayStats.pendingPayments)}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-sm">
                                        <DollarSign className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Pending Payments</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{formatCurrency(displayStats.pendingPayments)}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Additional Stat Cards for Regular Users (Expenses & Profit) */}
                {!isSuperAdmin && (
                    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-2 mt-3 sm:mt-0">
                        {/* Total Expenses Card */}
                        <div className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-sm">
                                        <TrendingDown className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Total Expenses</h3>
                                <p className="text-base sm:text-2xl lg:text-3xl font-black text-slate-900 truncate">{formatCurrency(displayStats.totalExpenses)}</p>
                                <p className="text-[9px] sm:text-xs text-slate-500 mt-1 sm:mt-2 truncate">Selected time range</p>
                            </div>
                        </div>

                        {/* Total Balance Card */}
                        <div className={`group relative overflow-hidden rounded-xl sm:rounded-2xl bg-white border shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105 ${displayStats.cashBalance < 0 ? 'border-red-300' : 'border-green-300'
                            }`}>
                            <div className={`absolute inset-0 transition-opacity duration-300 ${displayStats.cashBalance < 0
                                ? 'bg-gradient-to-br from-red-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100'
                                : 'bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100'
                                }`} />
                            <div className="relative p-4 sm:p-6">
                                <div className="flex items-center justify-between mb-2 sm:mb-4">
                                    <div className={`w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center shadow-sm ${displayStats.cashBalance < 0
                                        ? 'bg-gradient-to-br from-red-500 to-rose-600'
                                        : 'bg-gradient-to-br from-green-500 to-emerald-600'
                                        }`}>
                                        <TrendingUp className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-[10px] sm:text-sm font-bold text-slate-500 uppercase tracking-wider mb-0.5 sm:mb-1 truncate">Total Balance</h3>
                                <p className={`text-lg sm:text-3xl font-black truncate ${displayStats.cashBalance < 0 ? 'text-red-600' : 'text-green-600'
                                    }`}>
                                    {formatCurrency(displayStats.cashBalance)}
                                </p>
                                <p className="text-[9px] sm:text-xs text-slate-500 mt-1 sm:mt-2 truncate">Cash In Hand (Cash Revenue - Expenses)</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Revenue Chart with Dropdown Filter */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Revenue Chart</h2>

                            {/* Time Range Filter */}
                            <div className="flex items-center space-x-2 overflow-x-auto pb-2 -mb-2 hide-scrollbar">
                                <div className="flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 shadow-inner min-w-max">
                                    {[
                                        { value: 'today', label: '1D' },
                                        { value: 'last_week', label: '7D' },
                                        { value: 'last_month', label: '1M' },
                                        { value: 'last_6_months', label: '6M' },
                                        { value: 'last_year', label: '1Y' }
                                    ].map(range => (
                                        <button
                                            key={range.value}
                                            onClick={() => handleRevenueTimeRangeChange({ target: { value: range.value } })}
                                            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 ${
                                                revenueTimeRange === range.value 
                                                    ? 'bg-white text-indigo-600 shadow-md transform scale-105' 
                                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                                            }`}
                                        >
                                            {range.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Chart Container with Loading State */}
                        <div className={`relative transition-opacity duration-300 ${isLoadingRevenue ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                            {isLoadingRevenue && (
                                <div className="absolute inset-0 flex items-center justify-center z-10">
                                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                </div>
                            )}
                            <div className="transition-opacity duration-500 ease-in-out">
                                <ResponsiveContainer width="100%" height={350}>
                                    <AreaChart data={revenueChartData || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                                        <XAxis
                                            dataKey={getRevenueXAxisKey()}
                                            stroke="#64748b"
                                            style={{ fontSize: '12px', fontWeight: 500 }}
                                            tick={{ fill: '#64748b' }}
                                            tickLine={false}
                                            axisLine={false}
                                            angle={revenueTimeRange === 'last_month' || revenueTimeRange === 'last_year' ? -45 : 0}
                                            textAnchor={revenueTimeRange === 'last_month' || revenueTimeRange === 'last_year' ? 'end' : 'middle'}
                                            height={revenueTimeRange === 'last_month' || revenueTimeRange === 'last_year' ? 80 : 30}
                                            dy={10}
                                        />
                                        <YAxis
                                            stroke="#64748b"
                                            style={{ fontSize: '12px', fontWeight: 500 }}
                                            tick={{ fill: '#64748b' }}
                                            tickLine={false}
                                            axisLine={false}
                                            tickFormatter={(value) => {
                                                if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                                                if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                                                return value.toString();
                                            }}
                                            dx={-10}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(255, 255, 255, 0.98)',
                                                border: 'none',
                                                borderRadius: '12px',
                                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                                                color: '#1e293b',
                                                padding: '12px 16px',
                                            }}
                                            itemStyle={{ fontWeight: 600, color: '#4f46e5' }}
                                            labelStyle={{ color: '#64748b', fontWeight: 600, marginBottom: '4px' }}
                                            formatter={(value) => formatCurrency(value)}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px', color: '#1e293b', fontWeight: 600 }} iconType="circle" />
                                        <Area
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="#6366f1"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorRevenue)"
                                            name="Revenue"
                                            activeDot={{ r: 6, fill: '#6366f1', stroke: '#fff', strokeWidth: 3, boxShadow: '0 0 10px rgba(99,102,241,0.5)' }}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Student Enrollments - Bar Chart with Dropdown Filter */}
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Student Enrollments</h2>

                            {/* Time Range Filter */}
                            <div className="flex items-center space-x-2 overflow-x-auto pb-2 -mb-2 hide-scrollbar">
                                <div className="flex bg-slate-100/80 p-1 rounded-xl border border-slate-200/60 shadow-inner min-w-max">
                                    {[
                                        { value: 'today', label: '1D' },
                                        { value: 'last_week', label: '7D' },
                                        { value: 'last_month', label: '1M' },
                                        { value: 'last_6_months', label: '6M' },
                                        { value: 'last_year', label: '1Y' }
                                    ].map(range => (
                                        <button
                                            key={range.value}
                                            onClick={() => handleEnrollmentTimeRangeChange({ target: { value: range.value } })}
                                            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all duration-300 ${
                                                enrollmentTimeRange === range.value 
                                                    ? 'bg-white text-emerald-600 shadow-md transform scale-105' 
                                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                                            }`}
                                        >
                                            {range.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Chart Container with Loading State */}
                        <div className={`relative transition-opacity duration-300 ${isLoadingEnrollment ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                            {isLoadingEnrollment && (
                                <div className="absolute inset-0 flex items-center justify-center z-10">
                                    <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
                                </div>
                            )}
                            <div className="transition-opacity duration-500 ease-in-out">
                                <ResponsiveContainer width="100%" height={350}>
                                    <BarChart data={displayEnrollmentData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barSize={32}>
                                        <defs>
                                            <linearGradient id="colorEnrollments" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#10b981" />
                                                <stop offset="100%" stopColor="#059669" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                                        <XAxis
                                            dataKey={getEnrollmentXAxisKey()}
                                            stroke="#64748b"
                                            style={{ fontSize: '12px', fontWeight: 500 }}
                                            tick={{ fill: '#64748b' }}
                                            tickLine={false}
                                            axisLine={false}
                                            angle={enrollmentTimeRange === 'last_month' || enrollmentTimeRange === 'last_year' ? -45 : 0}
                                            textAnchor={enrollmentTimeRange === 'last_month' || enrollmentTimeRange === 'last_year' ? 'end' : 'middle'}
                                            height={enrollmentTimeRange === 'last_month' || enrollmentTimeRange === 'last_year' ? 80 : 30}
                                            dy={10}
                                        />
                                        <YAxis
                                            stroke="#64748b"
                                            style={{ fontSize: '12px', fontWeight: 500 }}
                                            tick={{ fill: '#64748b' }}
                                            tickLine={false}
                                            axisLine={false}
                                            dx={-10}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(255, 255, 255, 0.98)',
                                                border: 'none',
                                                borderRadius: '12px',
                                                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                                                color: '#1e293b',
                                                padding: '12px 16px',
                                            }}
                                            itemStyle={{ fontWeight: 600, color: '#10b981' }}
                                            labelStyle={{ color: '#64748b', fontWeight: 600, marginBottom: '4px' }}
                                            cursor={{ fill: 'rgba(241, 245, 249, 0.5)' }}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px', color: '#1e293b', fontWeight: 600 }} iconType="circle" />
                                        <Bar
                                            dataKey="enrollments"
                                            fill="url(#colorEnrollments)"
                                            radius={[6, 6, 0, 0]}
                                            name="Enrollments"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Branch Performance Table - Bottom Row (Super Admin Only) */}
                {isSuperAdmin && displayStats.branchPerformance && displayStats.branchPerformance.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 sm:p-6">
                        <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4 sm:mb-6">Branch Performance - Current Month</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-slate-200">
                                <thead>
                                    <tr className="bg-slate-200/50 backdrop-blur-sm">
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Branch Name</th>
                                        <th className="text-right py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Students</th>
                                        <th className="text-right py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Monthly Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {displayStats.branchPerformance.map((branch, index) => (
                                        <tr
                                            key={branch.branch_id}
                                            className="hover:bg-white/60 transition-colors"
                                        >
                                            <td className="py-4 px-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                                                        {index + 1}
                                                    </div>
                                                    <span className="font-medium text-slate-900">{branch.branch_name}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-right text-slate-700 font-medium">
                                                {branch.student_count}
                                            </td>
                                            <td className="py-4 px-4 text-right text-slate-900 font-bold">
                                                {formatCurrency(branch.monthly_revenue)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Recent Students List (Regular Users Only) */}
                {!isSuperAdmin && displayStats.recentStudents && displayStats.recentStudents.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 sm:p-6 mt-6">
                        <div className="flex items-center justify-between mb-4 sm:mb-6">
                            <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Recent Students</h2>
                            <Link href={route('students.index')} className="text-xs sm:text-sm font-semibold text-indigo-600 hover:text-indigo-800">View All</Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-slate-200">
                                <thead>
                                    <tr className="bg-slate-200/50 backdrop-blur-sm">
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Student Name</th>
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Phone Number</th>
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Category</th>
                                        <th className="text-right py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Balance</th>
                                        <th className="text-center py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {displayStats.recentStudents.map((student) => (
                                        <tr
                                            key={student.id}
                                            className="hover:bg-white/60 transition-colors"
                                        >
                                            <td className="py-4 px-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                                                        {student.profile_picture ? (
                                                            <img src={`/storage/${student.profile_picture}`} alt={student.full_name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <UserPlus className="w-4 h-4 text-slate-400" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <span className="block font-bold text-slate-900">{student.full_name}</span>
                                                        <span className="block text-xs font-semibold text-slate-500">{student.index_number}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-left text-slate-700 font-medium">
                                                {student.phone || 'N/A'}
                                            </td>
                                            <td className="py-4 px-4 text-left">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-indigo-100 text-indigo-800">
                                                    {student.license_category}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-right text-slate-900 font-bold">
                                                <span className={student.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}>
                                                    {formatCurrency(student.balance)}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                <Link
                                                    href={route('students.show', student.id)}
                                                    className="inline-flex items-center p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Branch Close Preview Modal */}
                <BranchCloseModal
                    isOpen={showCloseModal}
                    onClose={() => !isClosing && setShowCloseModal(false)}
                    onConfirm={handleConfirmClose}
                    isClosing={isClosing}
                    isLoadingData={isLoadingCloseData}
                    summaryData={closeData}
                />

                {/* Vehicle Alert Detail Modal */}
                <VehicleAlertDetailModal
                    isOpen={showAlertModal}
                    onClose={() => {
                        setShowAlertModal(false);
                        setSelectedAlert(null);
                    }}
                    alert={selectedAlert}
                />
            </div>
        </AuthenticatedLayout>
    );
}
