import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Download, Plus, Filter } from 'lucide-react';
import NewPaymentModal from './NewPaymentModal';
import PaymentsTable from '@/Components/Payments/PaymentsTable';

export default function Index({ payments, filters, students, bankAccounts = [] }) {
    const [isNewPaymentModalOpen, setIsNewPaymentModalOpen] = useState(false);
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('payments.index'), {
            date_from: dateFrom || null,
            date_to: dateTo || null,
        }, { preserveState: true, replace: true });
    };

    const inputCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500';

    const headerActions = (
        <>
            <button
                type="button"
                onClick={() => setIsNewPaymentModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
            >
                <Plus className="w-3.5 h-3.5" />
                <span>New Payment</span>
            </button>
            <a
                href={route('reports.monthly-revenue')}
                onClick={(e) => { e.preventDefault(); window.location.href = route('reports.monthly-revenue'); }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
            >
                <Download className="w-3.5 h-3.5" />
                <span>Monthly Report</span>
            </a>
        </>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Payments"
            pageSubtitle="Track student fee collections, receipts & revenue"
            headerActions={headerActions}
        >
            <Head title="Payments" />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <form onSubmit={handleFilter} className="p-3.5 sm:p-4">
                        <div className="grid grid-cols-5 sm:grid-cols-3 gap-1.5 sm:gap-2.5 items-end">
                            <div className="col-span-2 sm:col-span-1">
                                <label htmlFor="date_from" className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">From Date</label>
                                <input type="date" id="date_from" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={inputCls} />
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                                <label htmlFor="date_to" className="hidden sm:block text-[11px] font-bold text-slate-600 mb-1">To Date</label>
                                <input type="date" id="date_to" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={inputCls} />
                            </div>
                            <div className="col-span-1">
                                <button type="submit" title="Filter" className="w-full px-2 sm:px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5">
                                    <Filter className="w-3.5 h-3.5" /><span className="hidden sm:inline">Filter</span>
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                <PaymentsTable payments={payments} />
            </div>

            <NewPaymentModal isOpen={isNewPaymentModalOpen} onClose={() => setIsNewPaymentModalOpen(false)} students={students} bankAccounts={bankAccounts} />
        </AuthenticatedLayout>
    );
}
