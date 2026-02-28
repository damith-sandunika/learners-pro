import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { AlertTriangle, TrendingUp, TrendingDown, Users, FileText, CheckCircle2, Loader2, X } from 'lucide-react';

export default function BranchCloseModal({
    isOpen,
    onClose,
    onConfirm,
    isClosing,
    isLoadingData,
    summaryData
}) {
    // Local currency formatter fallback
    const formatMoney = (amount) => {
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount || 0);
    };

    return (
        <Transition.Root show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 z-10 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            <Dialog.Panel className="relative transform overflow-hidden rounded-2xl bg-white/90 backdrop-blur-xl text-left shadow-2xl transition-all sm:my-8 w-full max-w-2xl border border-white/40">

                                {/* Header */}
                                <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-4 flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-rose-500/20 p-2 rounded-lg">
                                            <CheckCircle2 className="w-6 h-6 text-rose-400" />
                                        </div>
                                        <div>
                                            <Dialog.Title as="h3" className="text-xl font-bold text-white">
                                                Branch Daily Close
                                            </Dialog.Title>
                                            <p className="text-sm text-slate-300">
                                                {summaryData?.date || 'Today'} • {summaryData?.branch_name || ''}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        disabled={isClosing}
                                        className="text-slate-400 hover:text-white transition-colors"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                {/* Content */}
                                <div className="px-6 py-6 max-h-[60vh] overflow-y-auto">
                                    {isLoadingData ? (
                                        <div className="flex flex-col items-center justify-center py-12">
                                            <Loader2 className="w-10 h-10 text-rose-500 animate-spin mb-4" />
                                            <p className="text-slate-600 font-medium">Calculating daily summary...</p>
                                        </div>
                                    ) : summaryData ? (
                                        <div className="space-y-6">
                                            {/* Financial Overview Cards */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div className="bg-green-50 border border-green-100 rounded-xl p-4">
                                                    <p className="text-xs font-bold text-green-700 uppercase tracking-wider mb-1">Total Income</p>
                                                    <p className="text-xl font-black text-green-700">{formatMoney(summaryData.total_income)}</p>
                                                </div>
                                                <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                                                    <p className="text-xs font-bold text-red-700 uppercase tracking-wider mb-1">Total Expenses</p>
                                                    <p className="text-xl font-black text-red-700">{formatMoney(summaryData.total_expenses)}</p>
                                                </div>
                                                <div className={`border rounded-xl p-4 ${summaryData.net_balance >= 0 ? 'bg-indigo-50 border-indigo-100' : 'bg-orange-50 border-orange-100'}`}>
                                                    <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${summaryData.net_balance >= 0 ? 'text-indigo-700' : 'text-orange-700'}`}>Net Balance</p>
                                                    <p className={`text-xl font-black ${summaryData.net_balance >= 0 ? 'text-indigo-700' : 'text-orange-700'}`}>
                                                        {formatMoney(summaryData.net_balance)}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Statistics List */}
                                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                                                <h4 className="font-bold text-slate-800 mb-4 flex items-center">
                                                    <TrendingUp className="w-4 h-4 mr-2 text-slate-500" />
                                                    Activity Summary
                                                </h4>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                                                        <span className="text-sm font-medium text-slate-600">New Registrations</span>
                                                        <span className="text-sm font-bold text-slate-900 bg-white px-2 py-0.5 rounded shadow-sm border border-slate-100">
                                                            {summaryData.registrations_count}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                                                        <span className="text-sm font-medium text-slate-600">Trials Conducted</span>
                                                        <span className="text-sm font-bold text-slate-900 bg-white px-2 py-0.5 rounded shadow-sm border border-slate-100">
                                                            {summaryData.trials_count}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center pb-2 border-b border-slate-200 md:border-b-0">
                                                        <span className="text-sm font-medium text-slate-600">Exams Attempted</span>
                                                        <span className="text-sm font-bold text-slate-900 bg-white px-2 py-0.5 rounded shadow-sm border border-slate-100">
                                                            {summaryData.exams_count}
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center pb-2 border-border-slate-200 md:border-b-0">
                                                        <span className="text-sm font-medium text-slate-600">Practical Sessions</span>
                                                        <span className="text-sm font-bold text-slate-900 bg-white px-2 py-0.5 rounded shadow-sm border border-slate-100">
                                                            {summaryData.practices_count}
                                                        </span>
                                                    </div>
                                                </div>

                                                {summaryData.instructors_involved && summaryData.instructors_involved !== 'None' && (
                                                    <div className="mt-4 pt-3 border-t border-slate-200">
                                                        <p className="text-xs text-slate-500 font-medium">Instructors Active Today:</p>
                                                        <p className="text-sm font-semibold text-slate-700 mt-1">{summaryData.instructors_involved}</p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Warning Text */}
                                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3">
                                                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                                                <div className="text-sm text-amber-800">
                                                    <p className="font-bold mb-1">Warning: Irreversible Action</p>
                                                    <p>Closing the branch will generate the daily report, email it to the Super Admin, and you will be automatically logged out of the system. Make sure all transactions for today are recorded.</p>
                                                </div>
                                            </div>

                                        </div>
                                    ) : (
                                        <div className="py-8 text-center text-red-500 font-medium">
                                            Failed to load summary data. Please try again.
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-3 rounded-b-2xl">
                                    <button
                                        type="button"
                                        disabled={isClosing}
                                        className="mt-3 inline-flex w-full justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto transition-all disabled:opacity-50"
                                        onClick={onClose}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        disabled={isClosing || isLoadingData || !summaryData}
                                        className="inline-flex w-full justify-center items-center rounded-xl bg-gradient-to-r from-rose-500 to-red-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-rose-600 hover:to-red-700 sm:w-auto transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                        onClick={onConfirm}
                                    >
                                        {isClosing ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                Closing Branch...
                                            </>
                                        ) : (
                                            'Close Branch'
                                        )}
                                    </button>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
