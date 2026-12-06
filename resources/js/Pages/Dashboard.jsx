import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { AlertTriangle, UserPlus } from 'lucide-react';
import VehicleAlertDetailModal from '@/Components/VehicleAlertDetailModal';
import BranchCloseModal from '@/Components/BranchCloseModal';
import DashboardMaintenanceAlerts from '@/Components/Dashboard/DashboardMaintenanceAlerts';
import DashboardStatsGrid from '@/Components/Dashboard/DashboardStatsGrid';
import DashboardCharts from '@/Components/Dashboard/DashboardCharts';
import DashboardTables from '@/Components/Dashboard/DashboardTables';
import { toast } from 'react-toastify';
import axios from 'axios';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

export default function Dashboard({
    stats,
    isSaasAdmin,
    userRole,
    revenueLast7Days,
    studentEnrollments,
    revenueChartData,
    enrollmentChartData,
    revenueTimeRange: initialRevenueTimeRange = 'today',
    enrollmentTimeRange: initialEnrollmentTimeRange = 'last_6_months',
    expiringVehicles = [],
    selectedBranchId = null,
    branches = [],
}) {
    const displayEnrollmentData = enrollmentChartData || studentEnrollments || [];
    const [revenueTimeRange, setRevenueTimeRange] = useState(initialRevenueTimeRange);
    const [enrollmentTimeRange, setEnrollmentTimeRange] = useState(initialEnrollmentTimeRange);
    const [isLoadingRevenue, setIsLoadingRevenue] = useState(false);
    const [isLoadingEnrollment, setIsLoadingEnrollment] = useState(false);
    const [selectedAlert, setSelectedAlert] = useState(null);
    const [showAlertModal, setShowAlertModal] = useState(false);
    const [showCloseModal, setShowCloseModal] = useState(false);
    const [closeData, setCloseData] = useState(null);
    const [isLoadingCloseData, setIsLoadingCloseData] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    const handleRevenueTimeRangeChange = (e) => {
        const range = e.target.value;
        if (range === revenueTimeRange) return;
        setIsLoadingRevenue(true);
        setRevenueTimeRange(range);
        router.get(route('dashboard'), { revenue_time_range: range, enrollment_time_range: enrollmentTimeRange, branch_id: selectedBranchId }, {
            preserveState: true,
            only: ['revenueChartData', 'revenueTimeRange', 'stats'],
            onFinish: () => setIsLoadingRevenue(false),
        });
    };

    const handleEnrollmentTimeRangeChange = (e) => {
        const range = e.target.value;
        if (range === enrollmentTimeRange) return;
        setIsLoadingEnrollment(true);
        setEnrollmentTimeRange(range);
        router.get(route('dashboard'), { revenue_time_range: revenueTimeRange, enrollment_time_range: range, branch_id: selectedBranchId }, {
            preserveState: true,
            only: ['enrollmentChartData', 'enrollmentTimeRange'],
            onFinish: () => setIsLoadingEnrollment(false),
        });
    };

    const handleBranchChange = (e) => {
        router.get(route('dashboard'), { revenue_time_range: revenueTimeRange, enrollment_time_range: enrollmentTimeRange, branch_id: e.target.value || null }, {
            preserveState: true,
            only: ['stats', 'revenueChartData', 'enrollmentChartData', 'selectedBranchId'],
        });
    };

    const handleSystemCloseClick = async () => {
        setShowCloseModal(true);
        setIsLoadingCloseData(true);
        setCloseData(null);
        try {
            const response = await axios.get(route('system.close.preview'));
            setCloseData(response.data);
        } catch {
            toast.error('Failed to fetch summary data.');
        } finally {
            setIsLoadingCloseData(false);
        }
    };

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
            },
        });
    };

    const displayStats = isSaasAdmin
        ? {
            totalBranches: stats?.total_branches || 0,
            totalStudents: stats?.total_students || 0,
            totalRevenue: stats?.total_revenue || 0,
            pendingPayments: stats?.pending_payments || 0,
            branchPerformance: stats?.branch_performance || [],
        }
        : {
            totalStudents: stats?.total_students || 0,
            totalStaff: stats?.total_staff || 0,
            revenueToday: stats?.revenue_today || 0,
            pendingPayments: stats?.pending_payments_total || 0,
            totalExpenses: stats?.total_expenses || 0,
            cashBalance: stats?.cash_balance || 0,
            recentStudents: stats?.recent_students || [],
            revenueData: revenueLast7Days || [],
        };

    const actionButtons = (
        <>
            {!isSaasAdmin && (userRole === 'owner' || isSaasAdmin) && branches?.length > 0 && (
                <select
                    value={selectedBranchId || ''}
                    onChange={handleBranchChange}
                    className="text-xs font-semibold rounded-lg border-slate-200 py-2 pl-3 pr-7 bg-white text-slate-700"
                >
                    <option value="">All Branches</option>
                    {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                </select>
            )}
            {(userRole === 'owner' || userRole === 'manager' || userRole === 'staff' || isSaasAdmin) && (
                <Link href={route('students.create')} className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-lg shadow-xs hover:shadow-md transition-all inline-flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add Student</span>
                </Link>
            )}
            {!isSaasAdmin && (userRole === 'manager' || userRole === 'owner') && (
                <button onClick={handleSystemCloseClick} className="px-3.5 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white text-xs font-bold rounded-lg shadow-xs hover:shadow-md transition-all inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Branch Close</span>
                </button>
            )}
        </>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Dashboard Overview"
            pageSubtitle="System Analytics & Performance"
            headerActions={actionButtons}
        >
            <Head title="Dashboard" />

            <div className="space-y-4 sm:space-y-5">
                <DashboardMaintenanceAlerts expiringVehicles={expiringVehicles} onSelectAlert={(item) => { setSelectedAlert(item); setShowAlertModal(true); }} />
                <DashboardStatsGrid isSaasAdmin={isSaasAdmin} displayStats={displayStats} formatCurrency={formatCurrency} />
                <DashboardCharts
                    revenueChartData={revenueChartData}
                    displayEnrollmentData={displayEnrollmentData}
                    revenueTimeRange={revenueTimeRange}
                    enrollmentTimeRange={enrollmentTimeRange}
                    isLoadingRevenue={isLoadingRevenue}
                    isLoadingEnrollment={isLoadingEnrollment}
                    onRevenueRangeChange={handleRevenueTimeRangeChange}
                    onEnrollmentRangeChange={handleEnrollmentTimeRangeChange}
                    formatCurrency={formatCurrency}
                />
                <DashboardTables isSaasAdmin={isSaasAdmin} displayStats={displayStats} formatCurrency={formatCurrency} />
                <BranchCloseModal isOpen={showCloseModal} onClose={() => !isClosing && setShowCloseModal(false)} onConfirm={handleConfirmClose} isClosing={isClosing} isLoadingData={isLoadingCloseData} summaryData={closeData} />
                <VehicleAlertDetailModal isOpen={showAlertModal} onClose={() => { setShowAlertModal(false); setSelectedAlert(null); }} alert={selectedAlert} />
            </div>
        </AuthenticatedLayout>
    );
}
