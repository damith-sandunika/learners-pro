import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { Filter, Plus } from 'lucide-react';
import ExpensesTable from '@/Components/Expenses/ExpensesTable';
import AddExpenseModal from '@/Components/Expenses/AddExpenseModal';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-';

export default function Index({ expenses, filters, categories, branches, vehicles, staff, pettyCashBalance = 0, hasOpenCashBook = false }) {
    const user = usePage()?.props?.auth?.user || null;
    const isSaasAdmin = user?.is_saas_admin || false;
    const userBranchId = user?.branch_id || null;

    const [showAddModal, setShowAddModal] = useState(false);
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');
    const [categoryFilter, setCategoryFilter] = useState(filters?.category || '');
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');
    const [branchFilter, setBranchFilter] = useState(filters?.branch_id || '');
    const [staffFilter, setStaffFilter] = useState(filters?.staff_id || '');

    const { data, setData, post, processing, errors, reset } = useForm({
        branch_id: isSaasAdmin ? '' : (userBranchId || ''),
        category: '',
        amount: '',
        description: '',
        expense_date: new Date().toISOString().split('T')[0],
        vehicle_id: '',
        staff_id: '',
        reference_period: '',
        payment_source: 'cash_book',
    });

    const filteredVehicles = useMemo(() => {
        if (!Array.isArray(vehicles)) return [];
        const bId = data.branch_id || userBranchId;
        return bId ? vehicles.filter((v) => v.branch_id == bId) : vehicles;
    }, [data.branch_id, vehicles, userBranchId]);

    const filteredStaff = useMemo(() => {
        if (!Array.isArray(staff)) return [];
        const bId = data.branch_id || userBranchId;
        return bId ? staff.filter((m) => m.branch_id == bId) : staff;
    }, [data.branch_id, staff, userBranchId]);

    const filterStaffOptions = useMemo(() => {
        if (!Array.isArray(staff)) return [];
        return branchFilter ? staff.filter((m) => m.branch_id == branchFilter) : staff;
    }, [branchFilter, staff]);

    useEffect(() => {
        if (data.branch_id) {
            setData('vehicle_id', '');
            setData('staff_id', '');
        }
    }, [data.branch_id]);

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('expenses.index'), {
            category: categoryFilter || null,
            date_from: dateFrom || null,
            date_to: dateTo || null,
            search: searchQuery || null,
            branch_id: branchFilter || null,
            staff_id: staffFilter || null,
        }, { preserveState: true, replace: true });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('expenses.store'), {
            preserveScroll: true,
            onSuccess: () => { setShowAddModal(false); reset(); },
        });
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this expense?')) {
            router.delete(route('expenses.destroy', id), { preserveScroll: true });
        }
    };

    const addBtn = (
        <button onClick={() => setShowAddModal(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs">
            <Plus className="w-3.5 h-3.5" />
            <span>Add Expense</span>
        </button>
    );

    const fCls = 'w-full px-2 sm:px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs text-slate-900';
    const lCls = 'hidden sm:block text-[11px] font-bold text-slate-600 mb-1';

    return (
        <AuthenticatedLayout
            pageTitle="Expenses"
            pageSubtitle="Track branch operating expenses, vehicle fuel & staff costs"
            headerActions={addBtn}
        >
            <Head title="Expenses" />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <form onSubmit={handleFilter} className="p-2.5 sm:p-4 space-y-1.5 sm:space-y-2.5">
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2.5 items-end">
                            {(isSaasAdmin || user?.is_owner) && (
                                <div>
                                    <label className={lCls}>Branch</label>
                                    <select value={branchFilter} onChange={(e) => { setBranchFilter(e.target.value); setStaffFilter(''); }} className={fCls}>
                                        <option value="">Branches</option>
                                        {branches?.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                                    </select>
                                </div>
                            )}
                            <div>
                                <label className={lCls}>User / Staff</label>
                                <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)} className={fCls}>
                                    <option value="">Users</option>
                                    {filterStaffOptions.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                                </select>
                            </div>
                            <div className={(isSaasAdmin || user?.is_owner) ? '' : 'col-span-2 sm:col-span-1'}>
                                <label className={lCls}>Category</label>
                                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={fCls}>
                                    <option value="">Categories</option>
                                    {categories?.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                            </div>
                            <div className="hidden sm:block">
                                <label className={lCls}>From Date</label>
                                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={fCls} />
                            </div>
                            <div className="hidden sm:block">
                                <label className={lCls}>To Date</label>
                                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={fCls} />
                            </div>
                            <div className="hidden sm:block">
                                <button type="submit" className="w-full px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5">
                                    <Filter className="w-3.5 h-3.5" /><span>Filter</span>
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5 items-center">
                            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={`sm:hidden col-span-3 ${fCls}`} title="From Date" />
                            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={`sm:hidden col-span-3 ${fCls}`} title="To Date" />
                            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..." className={`col-span-4 sm:col-span-12 ${fCls}`} />
                            <button type="submit" title="Filter" className="sm:hidden col-span-2 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg inline-flex items-center justify-center">
                                <Filter className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </form>
                </div>

                <ExpensesTable expenses={expenses} formatDate={formatDate} formatCurrency={formatCurrency} onDelete={handleDelete} />
            </div>

            <AddExpenseModal show={showAddModal} isSaasAdmin={isSaasAdmin} branches={branches} categories={categories} filteredVehicles={filteredVehicles} filteredStaff={filteredStaff} pettyCashBalance={pettyCashBalance} hasOpenCashBook={hasOpenCashBook} data={data} setData={setData} errors={errors} processing={processing} onClose={() => { setShowAddModal(false); reset(); }} onSubmit={handleSubmit} />
        </AuthenticatedLayout>
    );
}
