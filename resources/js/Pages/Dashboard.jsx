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
import { Building2, GraduationCap, DollarSign, UserPlus, Loader2, AlertTriangle, Car, TrendingUp, TrendingDown, Circle, Eye } from 'lucide-react';
import { Link } from '@inertiajs/react';
import VehicleAlertDetailModal from '@/Components/VehicleAlertDetailModal';
import BranchCloseModal from '@/Components/BranchCloseModal';
import { toast } from 'react-toastify';
import axios from 'axios';

export default function Dashboard({ stats, isSuperAdmin, userRole, revenueLast7Days, recentActivity, monthlyRevenue, studentEnrollments, revenueChartData, enrollmentChartData, revenueTimeRange: initialRevenueTimeRange = 'last_week', enrollmentTimeRange: initialEnrollmentTimeRange = 'last_6_months', expiringVehicles = [] }) {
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
        }, {
            preserveState: true,
            only: ['enrollmentChartData', 'enrollmentTimeRange'],
            onFinish: () => {
                setIsLoadingEnrollment(false);
            },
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
        todayRegistrations: stats?.today_registrations || 0,
        revenueData: stats?.revenue_last_30_days || [],
        branchPerformance: stats?.branch_performance || [],
    } : {
        totalStudents: stats?.totalStudents || 0,
        revenueToday: stats?.revenueToday || 0,
        revenueThisMonth: stats?.revenueThisMonth || 0,
        pendingPayments: stats?.pendingPayments || 0,
        totalExpenses: stats?.total_expenses || 0,
        netProfit: stats?.net_profit || 0,
        revenueData: revenueLast7Days || [],
    };

    return (
        <AuthenticatedLayout header={
            <div className="flex items-center justify-between w-full">
                <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
                {!isSuperAdmin && userRole === 'branch_manager' && (
                    <button
                        onClick={handleSystemCloseClick}
                        className="px-6 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:from-red-600 hover:to-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 flex items-center space-x-2"
                    >
                        <AlertTriangle className="w-4 h-4" />
                        <span>Branch Close</span>
                    </button>
                )}
            </div>
        }>
            <Head title="Dashboard" />

            <div className="space-y-6">
                {/* Maintenance Alerts - TOP ROW (Priority) */}
                {expiringVehicles && expiringVehicles.length > 0 && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                                    <AlertTriangle className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">Maintenance Alerts</h2>
                                    <p className="text-xs text-slate-700">Expiring within 14 days</p>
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
                                            className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/40 hover:bg-white/60 border border-slate-300 transition-all"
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
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Total Branches Card (Super Admin) or Total Students (Regular) */}
                    {isSuperAdmin ? (
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                        <Building2 className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Total Branches</h3>
                                <p className="text-3xl font-bold text-slate-900">{displayStats.totalBranches}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                        <GraduationCap className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Total Students</h3>
                                <p className="text-3xl font-bold text-slate-900">{displayStats.totalStudents}</p>
                            </div>
                        </div>
                    )}

                    {/* Total Students (Super Admin) or Revenue Today (Regular) */}
                    {isSuperAdmin ? (
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                                        <GraduationCap className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Total Students</h3>
                                <p className="text-3xl font-bold text-slate-900">{displayStats.totalStudents}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                                        <DollarSign className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Revenue Today</h3>
                                <p className="text-3xl font-bold text-slate-900">{formatCurrency(displayStats.revenueToday)}</p>
                            </div>
                        </div>
                    )}

                    {/* Total Revenue (Super Admin) or Revenue This Month (Regular) */}
                    {isSuperAdmin ? (
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-orange-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center shadow-lg">
                                        <DollarSign className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Total Revenue</h3>
                                <p className="text-3xl font-bold text-slate-900">{formatCurrency(displayStats.totalRevenue)}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-orange-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center shadow-lg">
                                        <DollarSign className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Revenue This Month</h3>
                                <p className="text-3xl font-bold text-slate-900">{formatCurrency(displayStats.revenueThisMonth)}</p>
                            </div>
                        </div>
                    )}

                    {/* Today's Registrations (Super Admin) or Pending Payments (Regular) */}
                    {isSuperAdmin ? (
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg">
                                        <UserPlus className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Today's Registrations</h3>
                                <p className="text-3xl font-bold text-slate-900">{displayStats.todayRegistrations}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg">
                                        <DollarSign className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Pending Payments</h3>
                                <p className="text-3xl font-bold text-slate-900">{formatCurrency(displayStats.pendingPayments)}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Additional Stat Cards for Regular Users (Expenses & Profit) */}
                {!isSuperAdmin && (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
                        {/* Total Expenses Card */}
                        <div className="group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-lg">
                                        <TrendingDown className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Total Expenses</h3>
                                <p className="text-3xl font-bold text-slate-900">{formatCurrency(displayStats.totalExpenses)}</p>
                                <p className="text-xs text-slate-600 mt-2">Based on selected time range</p>
                            </div>
                        </div>

                        {/* Net Profit Card */}
                        <div className={`group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 ${displayStats.netProfit < 0 ? 'border-red-300' : 'border-green-300'
                            }`}>
                            <div className={`absolute inset-0 transition-opacity duration-300 ${displayStats.netProfit < 0
                                ? 'bg-gradient-to-br from-red-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100'
                                : 'bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100'
                                }`} />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${displayStats.netProfit < 0
                                        ? 'bg-gradient-to-br from-red-500 to-rose-600'
                                        : 'bg-gradient-to-br from-green-500 to-emerald-600'
                                        }`}>
                                        <TrendingUp className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Net Profit</h3>
                                <p className={`text-3xl font-bold ${displayStats.netProfit < 0 ? 'text-red-600' : 'text-green-600'
                                    }`}>
                                    {formatCurrency(displayStats.netProfit)}
                                </p>
                                <p className="text-xs text-slate-600 mt-2">Revenue - Expenses</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Revenue Chart with Dropdown Filter */}
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-slate-900">Revenue Chart</h2>

                            {/* Time Range Dropdown */}
                            <select
                                value={revenueTimeRange}
                                onChange={handleRevenueTimeRangeChange}
                                className="px-4 py-2 bg-white/60 backdrop-blur-sm border border-slate-300 rounded-lg text-slate-900 text-sm font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                            >
                                <option value="today" className="bg-white text-slate-900">Today</option>
                                <option value="yesterday" className="bg-white text-slate-900">Yesterday</option>
                                <option value="last_week" className="bg-white text-slate-900">Last Week</option>
                                <option value="last_month" className="bg-white text-slate-900">Last Month</option>
                                <option value="last_6_months" className="bg-white text-slate-900">Last 6 Months</option>
                                <option value="last_year" className="bg-white text-slate-900">Last Year</option>
                            </select>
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
                                    <LineChart data={revenueChartData || []}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} />
                                        <XAxis
                                            dataKey={getRevenueXAxisKey()}
                                            stroke="#1e293b"
                                            style={{ fontSize: '12px', fontWeight: 500 }}
                                            tick={{ fill: '#1e293b' }}
                                            angle={revenueTimeRange === 'last_month' || revenueTimeRange === 'last_year' ? -45 : 0}
                                            textAnchor={revenueTimeRange === 'last_month' || revenueTimeRange === 'last_year' ? 'end' : 'middle'}
                                            height={revenueTimeRange === 'last_month' || revenueTimeRange === 'last_year' ? 80 : 30}
                                        />
                                        <YAxis
                                            stroke="#1e293b"
                                            style={{ fontSize: '12px', fontWeight: 500 }}
                                            tick={{ fill: '#1e293b' }}
                                            tickFormatter={(value) => {
                                                if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                                                if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                                                return value.toString();
                                            }}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                                border: '1px solid rgba(148, 163, 184, 0.3)',
                                                borderRadius: '8px',
                                                backdropFilter: 'blur(10px)',
                                                color: '#1e293b',
                                            }}
                                            labelStyle={{ color: '#1e293b', fontWeight: 600 }}
                                            formatter={(value) => formatCurrency(value)}
                                        />
                                        <Legend wrapperStyle={{ color: '#1e293b', fontWeight: 500 }} />
                                        <Line
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="#6366f1"
                                            strokeWidth={2}
                                            dot={false}
                                            activeDot={{ r: 4, fill: '#6366f1' }}
                                            name="Revenue"
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Student Enrollments - Bar Chart with Dropdown Filter */}
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-slate-900">Student Enrollments</h2>

                            {/* Time Range Dropdown */}
                            <select
                                value={enrollmentTimeRange}
                                onChange={handleEnrollmentTimeRangeChange}
                                className="px-4 py-2 bg-white/60 backdrop-blur-sm border border-slate-300 rounded-lg text-slate-900 text-sm font-medium focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                            >
                                <option value="today" className="bg-white text-slate-900">Today</option>
                                <option value="yesterday" className="bg-white text-slate-900">Yesterday</option>
                                <option value="last_week" className="bg-white text-slate-900">Last Week</option>
                                <option value="last_month" className="bg-white text-slate-900">Last Month</option>
                                <option value="last_6_months" className="bg-white text-slate-900">Last 6 Months</option>
                                <option value="last_year" className="bg-white text-slate-900">Last Year</option>
                            </select>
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
                                    <BarChart data={displayEnrollmentData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} />
                                        <XAxis
                                            dataKey={getEnrollmentXAxisKey()}
                                            stroke="#1e293b"
                                            style={{ fontSize: '12px', fontWeight: 500 }}
                                            tick={{ fill: '#1e293b' }}
                                            angle={enrollmentTimeRange === 'last_month' || enrollmentTimeRange === 'last_year' ? -45 : 0}
                                            textAnchor={enrollmentTimeRange === 'last_month' || enrollmentTimeRange === 'last_year' ? 'end' : 'middle'}
                                            height={enrollmentTimeRange === 'last_month' || enrollmentTimeRange === 'last_year' ? 80 : 30}
                                        />
                                        <YAxis
                                            stroke="#1e293b"
                                            style={{ fontSize: '12px', fontWeight: 500 }}
                                            tick={{ fill: '#1e293b' }}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                                border: '1px solid rgba(148, 163, 184, 0.3)',
                                                borderRadius: '8px',
                                                backdropFilter: 'blur(10px)',
                                                color: '#1e293b',
                                            }}
                                            labelStyle={{ color: '#1e293b', fontWeight: 600 }}
                                        />
                                        <Legend wrapperStyle={{ color: '#1e293b', fontWeight: 500 }} />
                                        <Bar
                                            dataKey="enrollments"
                                            fill="#10b981"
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
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <h2 className="text-xl font-bold text-slate-900 mb-6">Branch Performance - Current Month</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-slate-200">
                                <thead>
                                    <tr className="bg-slate-200/50 backdrop-blur-sm">
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Branch Name</th>
                                        <th className="text-right py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Students</th>
                                        <th className="text-right py-3 px-4 text-sm font-semibold text-slate-900 font-bold">Monthly Revenue</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white/40 divide-y divide-slate-200">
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
