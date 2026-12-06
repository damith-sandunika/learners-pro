import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { AlertTriangle, UserPlus, Lock, DoorOpen, BookOpen, History, ArrowRight, Wallet, Plus, X } from 'lucide-react';
import VehicleAlertDetailModal from '@/Components/VehicleAlertDetailModal';
import BranchCloseModal from '@/Components/BranchCloseModal';
import DashboardMaintenanceAlerts from '@/Components/Dashboard/DashboardMaintenanceAlerts';
import DashboardStatsGrid from '@/Components/Dashboard/DashboardStatsGrid';
import BranchManagerDashboard from '@/Components/Dashboard/BranchManagerDashboard';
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
    revenueTimeRange: initialRevenueTimeRange = 'last_6_months',
    enrollmentTimeRange: initialEnrollmentTimeRange = 'last_6_months',
    expiringVehicles = [],
    selectedBranchId = null,
    branches = [],
    recentChangeLogs = [],
    pettyCashBranches = [],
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
            const response = await axios.get(route('system.close.preview'), { params: { branch_id: selectedBranchId } });
            setCloseData(response.data);
        } catch {
            toast.error('Failed to fetch summary data.');
        } finally {
            setIsLoadingCloseData(false);
        }
    };

    const handleConfirmClose = () => {
        setIsClosing(true);
        router.post(route('system.close'), { branch_id: selectedBranchId }, {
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

    const [showTopUpModal, setShowTopUpModal] = useState(false);
    const [topUpBranchId, setTopUpBranchId] = useState(pettyCashBranches?.[0]?.id || '');
    const [topUpAmount, setTopUpAmount] = useState('');
    const [topUpNotes, setTopUpNotes] = useState('');
    const [toppingUp, setToppingUp] = useState(false);

    const handlePettyCashTopUp = (e) => {
        e.preventDefault();
        if (!topUpBranchId || !topUpAmount) return;
        setToppingUp(true);
        router.post(
            route('petty-cash.top-up'),
            { branch_id: topUpBranchId, amount: topUpAmount, notes: topUpNotes },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowTopUpModal(false);
                    setTopUpAmount('');
                    setTopUpNotes('');
                    toast.success('Petty cash topped up successfully.');
                },
                onFinish: () => setToppingUp(false),
            }
        );
    };

    const { shiftStatus = {}, auth = {} } = usePage()?.props || {};
    const isOwnerUser = Boolean(auth?.user?.is_owner) || userRole === 'owner';
    const isCompanyWideView = Boolean(isSaasAdmin) || isOwnerUser;
    const [branchNotes, setBranchNotes] = useState('');
    const [openingBranch, setOpeningBranch] = useState(false);

    if (shiftStatus?.is_branch_gated && !shiftStatus?.branch_shift_open) {
        const isClosedToday = !!shiftStatus?.closed_today;
        const isPendingReopen = !!shiftStatus?.pending_reopen_request;

        return (
            <AuthenticatedLayout pageTitle={isClosedToday ? 'Branch Closed & Locked' : 'Branch Shift Closed'} pageSubtitle={shiftStatus.branch_name || 'Open branch to continue'}>
                <Head title="Branch Closed" />
                <div className="max-w-lg mx-auto mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center space-y-5">
                    <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                        <Lock className="w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-slate-900">
                            {isClosedToday ? 'Branch is Closed & Locked for Today' : 'Branch is Currently Closed'}
                        </h2>
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                            {isClosedToday
                                ? 'Today\'s branch shift and cash books have been closed. To resume operations today, submit a Re-Open Request for Company Owner approval.'
                                : 'Open today\'s branch shift to unlock the Dashboard and Daily Cash Book. Opening balances are managed directly in your Cash Book.'}
                        </p>
                    </div>
                    {isClosedToday ? (
                        isPendingReopen ? (
                            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                                Re-Open Request submitted. Waiting for Company Owner approval.
                            </div>
                        ) : (
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setOpeningBranch(true);
                                    router.post(route('branch-shifts.reopen-request'), { reason: branchNotes || 'Need to re-open branch for today' }, { onFinish: () => setOpeningBranch(false) });
                                }}
                                className="space-y-3 text-left"
                            >
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Reason for Re-Open *</label>
                                    <input required value={branchNotes} onChange={(e) => setBranchNotes(e.target.value)} placeholder="e.g. Late student registration or payment" className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs" />
                                </div>
                                <button type="submit" disabled={openingBranch} className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center justify-center gap-2">
                                    <Lock className="w-4 h-4" /> Request Branch Re-Open
                                </button>
                            </form>
                        )
                    ) : (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                setOpeningBranch(true);
                                router.post(route('branch-shifts.open'), { notes: branchNotes }, { onFinish: () => setOpeningBranch(false) });
                            }}
                            className="space-y-3 text-left"
                        >
                            <div>
                                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Opening Notes (Optional)</label>
                                <input value={branchNotes} onChange={(e) => setBranchNotes(e.target.value)} placeholder="e.g. Morning shift started" className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs" />
                            </div>
                            <button type="submit" disabled={openingBranch} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center justify-center gap-2">
                                <DoorOpen className="w-4 h-4" /> Open Branch for Today
                            </button>
                        </form>
                    )}
                </div>
            </AuthenticatedLayout>
        );
    }

    const displayStats = isCompanyWideView
        ? {
            totalBranches: stats?.total_branches || 0,
            totalStudents: stats?.total_students || 0,
            todayRegistrations: stats?.today_registrations || 0,
            totalRevenue: stats?.total_revenue || 0,
            revenueToday: stats?.revenue_today || 0,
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
            {!isOwnerUser && (userRole === 'manager' || userRole === 'staff') && (
                <Link href={route('students.create')} className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold rounded-lg shadow-xs hover:shadow-md transition-all inline-flex items-center gap-1.5">
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Add Student</span>
                </Link>
            )}
            {!isSaasAdmin && !isOwnerUser && userRole === 'manager' && (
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
                {shiftStatus?.is_branch_gated && shiftStatus?.branch_shift_open && !shiftStatus?.cash_book_open && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div>
                            <h3 className="text-xs font-black text-amber-900">Cash Book Shift Not Open</h3>
                            <p className="text-[11px] text-amber-700">Branch is open, but you must open your Daily Cash Book to access Students, Payments, Expenses, and other operations.</p>
                        </div>
                        <Link href={route('cash-books.index')} className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold">
                            <BookOpen className="w-3.5 h-3.5" /> Open Daily Cash Book
                        </Link>
                    </div>
                )}
                <DashboardMaintenanceAlerts expiringVehicles={expiringVehicles} onSelectAlert={(item) => { setSelectedAlert(item); setShowAlertModal(true); }} />
                {!isOwnerUser && userRole === 'manager' ? (
                    <BranchManagerDashboard displayStats={displayStats} formatCurrency={formatCurrency} />
                ) : (
                    <DashboardStatsGrid isSaasAdmin={isCompanyWideView} displayStats={displayStats} formatCurrency={formatCurrency} />
                )}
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
                <DashboardTables isSaasAdmin={isCompanyWideView} displayStats={displayStats} formatCurrency={formatCurrency} />
                {isOwnerUser && pettyCashBranches.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                    <Wallet className="w-4 h-4" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-extrabold text-slate-900">Branch Petty Cash Balances</h2>
                                    <p className="text-[11px] text-slate-500">Top up branch petty cash for daily small expenses</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setTopUpBranchId(pettyCashBranches[0]?.id || '');
                                    setShowTopUpModal(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs"
                            >
                                <Plus className="w-3.5 h-3.5" /> Top Up Petty Cash
                            </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {pettyCashBranches.map((b) => (
                                <div key={b.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-xs font-bold text-slate-700">{b.name}</p>
                                        <p className="text-base font-black text-emerald-700 mt-0.5">{formatCurrency(b.balance)}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTopUpBranchId(b.id);
                                            setShowTopUpModal(true);
                                        }}
                                        className="px-2.5 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50 text-[11px] font-bold"
                                    >
                                        + Top Up
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {showTopUpModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
                            <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold">Top Up Petty Cash</h3>
                                    <p className="text-xs text-emerald-100">Add funds to branch petty cash</p>
                                </div>
                                <button type="button" onClick={() => setShowTopUpModal(false)} className="p-1.5 rounded-lg hover:bg-white/15">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handlePettyCashTopUp} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Branch *</label>
                                    <select
                                        required
                                        value={topUpBranchId}
                                        onChange={(e) => setTopUpBranchId(e.target.value)}
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
                                    >
                                        {pettyCashBranches.map((b) => (
                                            <option key={b.id} value={b.id}>{b.name} ({formatCurrency(b.balance)})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Top-Up Amount (LKR) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="1"
                                        required
                                        value={topUpAmount}
                                        onChange={(e) => setTopUpAmount(e.target.value)}
                                        placeholder="e.g. 5000"
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Notes (Optional)</label>
                                    <input
                                        type="text"
                                        value={topUpNotes}
                                        onChange={(e) => setTopUpNotes(e.target.value)}
                                        placeholder="e.g. Weekly petty cash float"
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                    <button type="button" onClick={() => setShowTopUpModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={toppingUp} className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50">
                                        {toppingUp ? 'Adding...' : 'Confirm Top Up'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                {isOwnerUser && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                                    <History className="w-4 h-4" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-extrabold text-slate-900">Recent Changes & Audit Trail</h2>
                                    <p className="text-[11px] text-slate-500">Student registration & payment edits with before/after values</p>
                                </div>
                            </div>
                            <Link href={route('change-logs.index')} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
                                View All Logs
                            </Link>
                        </div>
                        {recentChangeLogs.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {recentChangeLogs.map((log) => {
                                    const oldVals = log.old_values || {};
                                    const newVals = log.new_values || {};
                                    const changedKeys = Array.from(new Set([...Object.keys(oldVals), ...Object.keys(newVals)]));
                                    return (
                                        <div key={log.id} className="py-3 flex flex-col gap-1.5 text-xs">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                                                        {log.module}
                                                    </span>
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-50 text-amber-700 border border-amber-200">
                                                        {log.action}
                                                    </span>
                                                    <span className="font-bold text-slate-900">{log.reference_no || `#${log.record_id}`}</span>
                                                    {log.branch?.name && <span className="text-slate-500">• {log.branch.name}</span>}
                                                </div>
                                                <div className="text-[11px] text-slate-500">
                                                    by <span className="font-semibold text-slate-700">{log.user?.name || 'System'}</span> • {new Date(log.created_at).toLocaleString()}
                                                </div>
                                            </div>
                                            {log.reason && <p className="text-[11px] text-slate-600">Reason: {log.reason}</p>}
                                            {changedKeys.length > 0 && (
                                                <div className="flex flex-wrap gap-2 mt-0.5">
                                                    {changedKeys.map((key) => (
                                                        <div key={key} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px]">
                                                            <span className="font-bold text-slate-600">{key.replace(/_/g, ' ')}:</span>
                                                            <span className="line-through text-rose-600">{String(oldVals[key] ?? '-')}</span>
                                                            <ArrowRight className="w-3 h-3 text-slate-400" />
                                                            <span className="font-bold text-emerald-700">{String(newVals[key] ?? '-')}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-500 py-4 text-center">No student or payment edits recorded yet.</p>
                        )}
                    </div>
                )}
                <BranchCloseModal isOpen={showCloseModal} onClose={() => !isClosing && setShowCloseModal(false)} onConfirm={handleConfirmClose} isClosing={isClosing} isLoadingData={isLoadingCloseData} summaryData={closeData} />
                <VehicleAlertDetailModal isOpen={showAlertModal} onClose={() => { setShowAlertModal(false); setSelectedAlert(null); }} alert={selectedAlert} />
            </div>
        </AuthenticatedLayout>
    );
}
