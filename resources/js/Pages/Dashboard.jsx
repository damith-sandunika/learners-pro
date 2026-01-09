/**
 * Dashboard Page - Glassmorphism Design
 * 
 * Super Admin Dashboard with glassmorphism aesthetic.
 * Shows global statistics, revenue charts, and branch performance.
 * 
 * @package Resources\JS\Pages
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Building2, GraduationCap, DollarSign, UserPlus, Loader2, AlertTriangle, Car, TrendingUp, TrendingDown } from 'lucide-react';
import { Link } from '@inertiajs/react';

export default function Dashboard({ stats, isSuperAdmin, userRole, revenueLast7Days, recentActivity, monthlyRevenue, studentEnrollments, revenueChartData, enrollmentChartData, revenueTimeRange: initialRevenueTimeRange = 'last_week', enrollmentTimeRange: initialEnrollmentTimeRange = 'last_6_months', expiringVehicles = [] }) {
    // Fallback to studentEnrollments if enrollmentChartData is not provided (for backwards compatibility)
    const displayEnrollmentData = enrollmentChartData || studentEnrollments || [];
    const [revenueTimeRange, setRevenueTimeRange] = useState(initialRevenueTimeRange);
    const [enrollmentTimeRange, setEnrollmentTimeRange] = useState(initialEnrollmentTimeRange);
    const [isLoadingRevenue, setIsLoadingRevenue] = useState(false);
    const [isLoadingEnrollment, setIsLoadingEnrollment] = useState(false);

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
        <AuthenticatedLayout header={<h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>}>
            <Head title="Dashboard" />

            <div className="space-y-6">
                {/* Stat Cards - Top Row */}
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
                        <div className={`group relative overflow-hidden rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 ${
                            displayStats.netProfit < 0 ? 'border-red-300' : 'border-green-300'
                        }`}>
                            <div className={`absolute inset-0 transition-opacity duration-300 ${
                                displayStats.netProfit < 0 
                                    ? 'bg-gradient-to-br from-red-500/10 to-rose-600/10 opacity-0 group-hover:opacity-100' 
                                    : 'bg-gradient-to-br from-green-500/10 to-emerald-600/10 opacity-0 group-hover:opacity-100'
                            }`} />
                            <div className="relative p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                                        displayStats.netProfit < 0
                                            ? 'bg-gradient-to-br from-red-500 to-rose-600'
                                            : 'bg-gradient-to-br from-green-500 to-emerald-600'
                                    }`}>
                                        <TrendingUp className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-sm font-medium text-slate-700 mb-1">Net Profit</h3>
                                <p className={`text-3xl font-bold ${
                                    displayStats.netProfit < 0 ? 'text-red-600' : 'text-green-600'
                                }`}>
                                    {formatCurrency(displayStats.netProfit)}
                                </p>
                                <p className="text-xs text-slate-600 mt-2">Revenue - Expenses</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Maintenance Alerts Section */}
                {expiringVehicles && expiringVehicles.length > 0 && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg">
                                    <AlertTriangle className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Maintenance Alerts</h2>
                                    <p className="text-sm text-slate-700">Vehicles with documents expiring within 14 days</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-3">
                            {expiringVehicles.map((item, index) => (
                                <div
                                    key={item.vehicle.id || index}
                                    className="rounded-lg bg-white/40 backdrop-blur-sm border border-slate-300 p-4 hover:bg-white/60 transition-all"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                                                <Car className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900">{item.vehicle.vehicle_number}</h3>
                                                <p className="text-sm text-slate-700">{item.vehicle.model}</p>
                                                {item.vehicle.branch && (
                                                    <p className="text-xs text-slate-600">Branch: {item.vehicle.branch.name}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <div className="text-right">
                                                {item.expiry_info.map((expiry, idx) => {
                                                    const days = expiry.days_until_expiry;
                                                    let alertClass, alertText, alertBg;
                                                    
                                                    if (days <= 1) {
                                                        // Urgent: Red Alert
                                                        alertClass = 'bg-red-500/20 text-red-800 border-2 border-red-500';
                                                        alertBg = 'bg-red-500/10';
                                                        alertText = `Urgent: ${expiry.label} expires in ${days} day!`;
                                                    } else if (days <= 3) {
                                                        // Warning: Orange Alert
                                                        alertClass = 'bg-orange-500/20 text-orange-800 border-2 border-orange-500';
                                                        alertBg = 'bg-orange-500/10';
                                                        alertText = `Warning: ${expiry.label} expires in ${days} days!`;
                                                    } else if (days <= 7) {
                                                        // Notice: Yellow/Info Alert
                                                        alertClass = 'bg-yellow-500/20 text-yellow-800 border-2 border-yellow-500';
                                                        alertBg = 'bg-yellow-500/10';
                                                        alertText = `Notice: ${expiry.label} expires in ${days} days.`;
                                                    } else {
                                                        alertClass = 'bg-blue-500/20 text-blue-800 border-2 border-blue-500';
                                                        alertBg = 'bg-blue-500/10';
                                                        alertText = `${expiry.label} expires in ${days} days.`;
                                                    }
                                                    
                                                    return (
                                                        <div key={idx} className={`mb-2 last:mb-0 rounded-lg p-3 ${alertBg}`}>
                                                            <span className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-bold ${alertClass}`}>
                                                                {alertText}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <Link
                                                href={route('vehicles.show', item.vehicle.id)}
                                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                            >
                                                View Vehicle
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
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
            </div>
        </AuthenticatedLayout>
    );
}
