/**
 * Reports & Analytics Page
 * 
 * Comprehensive reports with financial summary, student performance, vehicle costs, and outstanding balances.
 * 
 * @package Resources\JS\Pages\Analytics
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, DollarSign, TrendingUp, TrendingDown, GraduationCap, Car, AlertTriangle, Filter, Calendar } from 'lucide-react';
import LoadingOverlay from '@/Components/LoadingOverlay';

export default function Analytics({ financialSummary, studentPerformance, vehicleCosts, outstandingBalances, filters, branches }) {
    // Safety check: Show loading if no data
    if (!financialSummary && !studentPerformance && !vehicleCosts && !outstandingBalances) {
        return <LoadingOverlay isVisible={true} message="Loading Reports & Analytics..." />;
    }

    const user = usePage().props.auth.user;
    const isSuperAdmin = user?.is_super_admin || false;

    const [dateFrom, setDateFrom] = useState(filters?.date_from || new Date().toISOString().split('T')[0]);
    const [dateTo, setDateTo] = useState(filters?.date_to || new Date().toISOString().split('T')[0]);
    const [branchId, setBranchId] = useState(filters?.branch_id || '');
    const [isLoadingData, setIsLoadingData] = useState(false);

    // Handle data loading state when filters change
    useEffect(() => {
        // Reset loading state when component mounts or data changes
        if (financialSummary || studentPerformance) {
            setIsLoadingData(false);
        }
    }, [financialSummary, studentPerformance, vehicleCosts, outstandingBalances]);

    // Safe data access with defaults
    const safeFinancialSummary = financialSummary || {
        total_income: 0,
        total_expenses: 0,
        net_profit: 0,
        daily_income: [],
    };

    const safeStudentPerformance = studentPerformance || {
        total_exams: 0,
        passed: 0,
        failed: 0,
        pass_rate: 0,
        by_instructor: [],
    };

    const safeVehicleCosts = vehicleCosts || [];
    const safeOutstandingBalances = outstandingBalances || [];

    /**
     * Handle filter form submission
     */
    const handleFilter = (e) => {
        e.preventDefault();
        setIsLoadingData(true);
        router.get(route('reports.index'), {
            date_from: dateFrom || null,
            date_to: dateTo || null,
            branch_id: branchId || null,
        }, {
            preserveState: true,
            replace: true,
            onFinish: () => {
                setIsLoadingData(false);
            },
        });
    };

    /**
     * Format currency in LKR
     */
    const formatCurrency = (amount) => {
        const value = amount || 0;
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value);
    };

    /**
     * Get PDF export URL - Use regular anchor tag for PDF downloads (not Inertia)
     */
    const getExportUrl = (reportType) => {
        const params = new URLSearchParams({
            date_from: dateFrom,
            date_to: dateTo,
        });
        if (branchId) {
            params.append('branch_id', branchId);
        }
        return route(`reports.export.${reportType}`) + '?' + params.toString();
    };

    // Chart colors
    const CHART_COLORS = {
        income: '#6366f1',
        expense: '#ef4444',
        profit: '#10b981',
        passed: '#10b981',
        failed: '#ef4444',
    };

    // Student performance pie chart data
    const performancePieData = [
        { name: 'Passed', value: safeStudentPerformance.passed || 0, color: CHART_COLORS.passed },
        { name: 'Failed', value: safeStudentPerformance.failed || 0, color: CHART_COLORS.failed },
    ];

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Reports & Analytics - Sisira Driving Training School" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Reports & Analytics</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Reports & Analytics</p>
                </div>
                </div>

            {/* Loading Overlay for Data Fetching */}
            <LoadingOverlay isVisible={isLoadingData} message="Loading Reports & Analytics..." />

            <div className="space-y-6">
                {/* Filters Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <form onSubmit={handleFilter} className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                        <div>
                            <label htmlFor="date_from" className="block text-sm font-bold text-slate-900 mb-2">
                                Start Date
                            </label>
                            <input
                                type="date"
                                id="date_from"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label htmlFor="date_to" className="block text-sm font-bold text-slate-900 mb-2">
                                End Date
                            </label>
                            <input
                                type="date"
                                id="date_to"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                            />
                        </div>

                        {isSuperAdmin && branches && (
                            <div>
                                <label htmlFor="branch_id" className="block text-sm font-bold text-slate-900 mb-2">
                                    Branch
                                </label>
                                <select
                                    id="branch_id"
                                    value={branchId}
                                    onChange={(e) => setBranchId(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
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

                        <div className="flex items-end">
                            <button
                                type="submit"
                                className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl flex items-center justify-center space-x-2"
                            >
                                <Filter className="w-5 h-5" />
                                <span>Apply Filters</span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* Financial Summary Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                                <DollarSign className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Financial Summary</h2>
                        </div>
                        <a
                            href={getExportUrl('financial-summary')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl"
                        >
                            <Download className="w-4 h-4" />
                            <span>Download PDF</span>
                        </a>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="p-4 rounded-lg bg-white border border-slate-300">
                            <p className="text-sm font-bold text-slate-700 mb-1">Total Income</p>
                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-green-600">
                                {formatCurrency(safeFinancialSummary.total_income)}
                            </p>
                        </div>
                        <div className="p-4 rounded-lg bg-white border border-slate-300">
                            <p className="text-sm font-bold text-slate-700 mb-1">Total Expenses</p>
                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-red-600">
                                {formatCurrency(safeFinancialSummary.total_expenses)}
                            </p>
                        </div>
                        <div className={`p-4 rounded-lg bg-white border ${(safeFinancialSummary.net_profit || 0) >= 0 ? 'border-green-300' : 'border-red-300'}`}>
                            <p className="text-sm font-bold text-slate-700 mb-1">Net Profit</p>
                            <p className={`text-2xl font-bold ${(safeFinancialSummary.net_profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {formatCurrency(safeFinancialSummary.net_profit)}
                            </p>
                        </div>
                    </div>

                    {/* Income Chart */}
                    {safeFinancialSummary.daily_income && safeFinancialSummary.daily_income.length > 0 && (
                        <div className="mt-6">
                            <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Daily Income Trend</h3>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={safeFinancialSummary.daily_income}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} />
                                    <XAxis
                                        dataKey="date"
                                        stroke="#1e293b"
                                        style={{ fontSize: '12px', fontWeight: 500 }}
                                        tick={{ fill: '#1e293b' }}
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
                                    <Line
                                        type="monotone"
                                        dataKey="income"
                                        stroke={CHART_COLORS.income}
                                        strokeWidth={2}
                                        dot={false}
                                        activeDot={{ r: 4 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Student Performance Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                                <GraduationCap className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Student Performance</h2>
                        </div>
                        <a
                            href={getExportUrl('student-performance')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl"
                        >
                            <Download className="w-4 h-4" />
                            <span>Download PDF</span>
                        </a>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Performance Stats */}
                        <div className="space-y-4">
                            <div className="p-4 rounded-lg bg-white border border-slate-300">
                                <p className="text-sm font-bold text-slate-700 mb-2">Total Exams</p>
                                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900">
                                    {safeStudentPerformance.total_exams}
                                </p>
                            </div>
                            <div className="p-4 rounded-lg bg-white border border-green-300">
                                <p className="text-sm font-bold text-slate-700 mb-2">Passed</p>
                                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-green-600">
                                    {safeStudentPerformance.passed}
                                </p>
                            </div>
                            <div className="p-4 rounded-lg bg-white border border-red-300">
                                <p className="text-sm font-bold text-slate-700 mb-2">Failed</p>
                                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-red-600">
                                    {safeStudentPerformance.failed}
                                </p>
                            </div>
                            <div className="p-4 rounded-lg bg-white border border-blue-300">
                                <p className="text-sm font-bold text-slate-700 mb-2">Pass Rate</p>
                                <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-blue-600">
                                    {safeStudentPerformance.pass_rate}%
                                </p>
                            </div>
                        </div>

                        {/* Pie Chart */}
                        {performancePieData.some(item => item.value > 0) && (
                            <div>
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Exam Results Distribution</h3>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={performancePieData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                            outerRadius={100}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {performancePieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                                border: '1px solid rgba(148, 163, 184, 0.3)',
                                                borderRadius: '8px',
                                                backdropFilter: 'blur(10px)',
                                                color: '#1e293b',
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* Performance by Instructor Table */}
                        {safeStudentPerformance.by_instructor && safeStudentPerformance.by_instructor.length > 0 && (
                            <div className="md:col-span-2">
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Performance by Instructor</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full divide-y divide-slate-200">
                                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Instructor</th>
                                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Total Exams</th>
                                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Passed</th>
                                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Failed</th>
                                                <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Pass Rate</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-200">
                                            {safeStudentPerformance.by_instructor.map((instructor) => (
                                                <tr key={instructor.instructor_id} className="hover:bg-white/60 transition-colors">
                                                    <td className="px-4 py-3 text-sm font-bold text-slate-900">
                                                        {instructor.instructor_name}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-slate-900 text-right">
                                                        {instructor.total_exams}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-green-600 font-bold text-right">
                                                        {instructor.passed}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-red-600 font-bold text-right">
                                                        {instructor.failed}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-slate-900 font-bold text-right">
                                                        {instructor.pass_rate}%
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Vehicle Costs Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-md">
                                <Car className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Vehicle Costs Breakdown</h2>
                        </div>
                        <a
                            href={getExportUrl('vehicle-costs')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl"
                        >
                            <Download className="w-4 h-4" />
                            <span>Download PDF</span>
                        </a>
                    </div>

                    {safeVehicleCosts && safeVehicleCosts.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-slate-200">
                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Vehicle Number</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Model</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Fuel Costs</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Maintenance Costs</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Total Costs</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {safeVehicleCosts.map((vehicle) => (
                                        <tr key={vehicle.vehicle_id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-4 py-3 text-sm font-bold text-slate-900">
                                                {vehicle.vehicle_number}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-900">
                                                {vehicle.vehicle_model}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-900 text-right">
                                                {formatCurrency(vehicle.fuel_costs)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-900 text-right">
                                                {formatCurrency(vehicle.maintenance_costs)}
                                            </td>
                                            <td className="px-4 py-3 text-sm font-bold text-slate-900 text-right">
                                                {formatCurrency(vehicle.total_costs)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <Car className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                            <p className="text-sm font-medium text-slate-600">No vehicle costs data available for the selected period</p>
                        </div>
                    )}
                </div>

                {/* Outstanding Balances Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-md">
                                <AlertTriangle className="w-5 h-5 text-white" />
                            </div>
                            <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Outstanding Balances</h2>
                            <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-sm font-bold border border-red-300">
                                &gt;50% Pending
                            </span>
                        </div>
                        <a
                            href={getExportUrl('outstanding-balances')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl"
                        >
                            <Download className="w-4 h-4" />
                            <span>Download PDF</span>
                        </a>
                    </div>

                    {safeOutstandingBalances && safeOutstandingBalances.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-slate-200">
                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Student Name</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">NIC</th>
                                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Phone</th>
                                        {isSuperAdmin && (
                                            <th className="px-4 py-3 text-left text-xs font-bold text-slate-900 uppercase">Branch</th>
                                        )}
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Package Price</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Paid Amount</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">Balance</th>
                                        <th className="px-4 py-3 text-right text-xs font-bold text-slate-900 uppercase">% Pending</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {safeOutstandingBalances.map((student) => (
                                        <tr key={student.student_id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-4 py-3 text-sm font-bold text-slate-900">
                                                <Link
                                                    href={route('students.show', student.student_id)}
                                                    className="text-indigo-600 hover:text-indigo-700"
                                                >
                                                    {student.student_name}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-900">
                                                {student.nic || '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-slate-900">
                                                {student.phone || '-'}
                                            </td>
                                            {isSuperAdmin && (
                                                <td className="px-4 py-3 text-sm text-slate-900">
                                                    {student.branch_name}
                                                </td>
                                            )}
                                            <td className="px-4 py-3 text-sm text-slate-900 text-right">
                                                {formatCurrency(student.package_price)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-green-600 font-bold text-right">
                                                {formatCurrency(student.paid_amount)}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-red-600 font-bold text-right">
                                                {formatCurrency(student.balance)}
                                            </td>
                                            <td className="px-4 py-3 text-sm font-bold text-red-600 text-right">
                                                {student.percentage_pending}%
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                            <p className="text-sm font-medium text-slate-600">No outstanding balances found (all students have paid 50% or more)</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

