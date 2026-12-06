import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Filter } from 'lucide-react';
import LoadingOverlay from '@/Components/LoadingOverlay';
import ReportsTabTable from '@/Components/Analytics/ReportsTabTable';

const fmt = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount || 0);

const REPORT_META = {
    payments: { title: 'Payments Report', subtitle: 'Collected student fee payments & receipt history' },
    pending: { title: 'Pending Payments', subtitle: 'Outstanding student balances & receivables' },
    expenses: { title: 'Expenses Report', subtitle: 'Branch operating, fuel, maintenance & staff expenses' },
    branches: { title: 'Branch Summary', subtitle: 'Branch-wise income, expenses, net profit & receivables' },
    performance: { title: 'Performance Report', subtitle: 'Written exam & practical trial pass/fail performance' },
    vehicles: { title: 'Vehicle Costs', subtitle: 'Fleet fuel, maintenance costs & compliance expiry ledger' },
};

export default function Analytics({
    activeReportTab = 'payments',
    financialSummary = {},
    paymentsList = [],
    expensesList = [],
    branchSummary = [],
    studentPerformance = {},
    vehicleCosts = [],
    outstandingBalances = [],
    filters = {},
    branches = null,
}) {
    const user = usePage().props.auth.user;
    const activeTab = activeReportTab || 'payments';
    const meta = REPORT_META[activeTab] || REPORT_META.payments;

    const [dateFrom, setDateFrom] = useState(filters?.date_from || new Date().toISOString().split('T')[0]);
    const [dateTo, setDateTo] = useState(filters?.date_to || new Date().toISOString().split('T')[0]);
    const [branchId, setBranchId] = useState(filters?.branch_id || '');
    const [isLoadingData, setIsLoadingData] = useState(false);

    const handleFilter = (e) => {
        e.preventDefault();
        setIsLoadingData(true);
        router.get(route('reports.tab', { tab: activeTab }), {
            date_from: dateFrom || null,
            date_to: dateTo || null,
            branch_id: branchId || null,
        }, {
            preserveState: true,
            replace: true,
            onFinish: () => setIsLoadingData(false),
        });
    };

    const totalPending = (outstandingBalances || []).reduce((acc, s) => acc + Number(s.balance || 0), 0);
    const totalVehicleCost = (vehicleCosts || []).reduce((acc, v) => acc + Number(v.total_costs || 0), 0);
    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900';
    const labelCls = 'block text-[11px] font-bold text-slate-600 mb-1';

    return (
        <AuthenticatedLayout pageTitle={meta.title} pageSubtitle={meta.subtitle}>
            <Head title={meta.title} />
            <LoadingOverlay isVisible={isLoadingData} message="Loading Report..." />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-2.5 sm:p-4">
                    <form onSubmit={handleFilter} className="grid grid-cols-6 sm:grid-cols-4 gap-1.5 sm:gap-2.5 items-end">
                        <div className="col-span-2 sm:col-span-1">
                            <label htmlFor="date_from" className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Start Date</label>
                            <input type="date" id="date_from" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={fieldCls} />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label htmlFor="date_to" className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">End Date</label>
                            <input type="date" id="date_to" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={fieldCls} />
                        </div>
                        {(user?.is_saas_admin || user?.is_owner) && branches && (
                            <div className="col-span-1">
                                <label htmlFor="branch_id" className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">Branch</label>
                                <select id="branch_id" value={branchId} onChange={(e) => setBranchId(e.target.value)} className={fieldCls}>
                                    <option value="">Branches</option>
                                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                        )}
                        <div className="col-span-1">
                            <button type="submit" title="Apply Filters" className="w-full px-2 sm:px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5">
                                <Filter className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Apply Filters</span>
                            </button>
                        </div>
                    </form>
                </div>

                {activeTab === 'payments' && (
                    <ReportsTabTable
                        title="Payment Collection Report"
                        csvFilename={`payments-${dateFrom}-to-${dateTo}.csv`}
                        summaryItems={[
                            { label: 'Total Collected', value: fmt(financialSummary?.total_income), color: 'text-emerald-600' },
                            { label: 'Records', value: paymentsList.length },
                        ]}
                        headers={['Receipt', 'Date', 'Index No', 'Student', 'Branch', 'Method', 'Amount']}
                        rows={paymentsList.map((p) => [p.receipt_number, p.date, p.index_number, p.student_name, p.branch_name, p.method, fmt(p.amount)])}
                        emptyText="No payments recorded in this date range."
                    />
                )}

                {activeTab === 'pending' && (
                    <ReportsTabTable
                        title="Pending Payments (Receivables)"
                        csvFilename="pending-payments.csv"
                        summaryItems={[
                            { label: 'Total Outstanding', value: fmt(totalPending), color: 'text-rose-600' },
                            { label: 'Students', value: outstandingBalances.length },
                        ]}
                        headers={['Index No', 'Student', 'Phone', 'Branch', 'Package', 'Paid', 'Balance Due', 'Pending %']}
                        rows={outstandingBalances.map((s) => [s.index_number, s.student_name, s.phone, s.branch_name, fmt(s.package_price), fmt(s.paid_amount), fmt(s.balance), `${s.percentage_pending}%`])}
                        emptyText="No pending student balances found."
                    />
                )}

                {activeTab === 'expenses' && (
                    <ReportsTabTable
                        title="Expenses Report"
                        csvFilename={`expenses-${dateFrom}-to-${dateTo}.csv`}
                        summaryItems={[
                            { label: 'Total Expenses', value: fmt(financialSummary?.total_expenses), color: 'text-rose-600' },
                            { label: 'Net Profit', value: fmt(financialSummary?.net_profit), color: 'text-indigo-600' },
                        ]}
                        headers={['Date', 'Category', 'Description', 'Vehicle / Staff', 'Branch', 'Amount']}
                        rows={expensesList.map((e) => [e.date, e.category, e.description, e.reference, e.branch_name, fmt(e.amount)])}
                        emptyText="No expenses recorded in this date range."
                    />
                )}

                {activeTab === 'branches' && (
                    <ReportsTabTable
                        title="Branch Financial Comparison"
                        csvFilename={`branch-summary-${dateFrom}-to-${dateTo}.csv`}
                        headers={['Branch', 'Students', 'Income', 'Expenses', 'Net Profit', 'Pending Receivables']}
                        rows={branchSummary.map((b) => [b.branch_name, b.student_count, fmt(b.income), fmt(b.expenses), fmt(b.net_profit), fmt(b.pending_balance)])}
                        emptyText="No branch data available."
                    />
                )}

                {activeTab === 'performance' && (
                    <ReportsTabTable
                        title="Exam & Trial Category Performance"
                        csvFilename={`performance-${dateFrom}-to-${dateTo}.csv`}
                        summaryItems={[
                            { label: 'Written Exams', value: studentPerformance?.total_exams || 0 },
                            { label: 'Exam Pass Rate', value: `${studentPerformance?.pass_rate || 0}%`, color: 'text-emerald-600' },
                        ]}
                        headers={['Category Code', 'Category Name', 'Passed', 'Failed', 'Total', 'Pass Rate']}
                        rows={(studentPerformance?.by_category || []).map((c) => [c.code, c.name, c.passed, c.failed, c.total, `${c.pass_rate}%`])}
                        emptyText="No trial/exam results recorded in this date range."
                    />
                )}

                {activeTab === 'vehicles' && (
                    <ReportsTabTable
                        title="Vehicle Cost & Compliance Ledger"
                        csvFilename={`vehicle-costs-${dateFrom}-to-${dateTo}.csv`}
                        summaryItems={[{ label: 'Total Fleet Cost', value: fmt(totalVehicleCost), color: 'text-indigo-600' }]}
                        headers={['Vehicle No', 'Model', 'Fuel Cost', 'Maintenance', 'Total Cost', 'License Expiry', 'Insurance Expiry']}
                        rows={vehicleCosts.map((v) => [v.vehicle_number, v.vehicle_model, fmt(v.fuel_costs), fmt(v.maintenance_costs), fmt(v.total_costs), v.license_expiry, v.insurance_expiry])}
                        emptyText="No vehicle expenses recorded in this date range."
                    />
                )}
            </div>
        </AuthenticatedLayout>
    );
}
