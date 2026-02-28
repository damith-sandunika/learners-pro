/**
 * Payment Modal Component - Light Glass Theme
 * 
 * Modal form for recording a new payment for a student.
 * Shows current balance and updates after payment.
 * 
 * @package Resources\JS\Components
 */

import { useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { X } from 'lucide-react';

export default function PaymentModal({ student, onClose }) {
    const [showReceipt, setShowReceipt] = useState(false);
    const [paymentData, setPaymentData] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: student.id,
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'Cash',
        remarks: '',
    });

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
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();

        // 1. Pre-open window immediately (Synchronous - prevents blocking)
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write('<html><body style="display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;"><h3>Processing Payment...</h3></body></html>');
        }

        post(route('payments.store'), {
            preserveScroll: true,
            onSuccess: (page) => {
                const paymentId = page.props.flash?.print_payment_id;

                if (paymentId && printWindow) {
                    // 2. Redirect the pre-opened window to the receipt
                    printWindow.location.href = route('payments.receipt', paymentId);
                } else if (printWindow) {
                    // Close if no payment ID returned
                    printWindow.close();
                }

                reset();
                onClose();
                router.reload({ preserveScroll: true });
            },
            onError: () => {
                // 3. Close window on error
                if (printWindow) printWindow.close();
            }
        });
    };

    // If showing receipt, render receipt component
    if (showReceipt && paymentData) {
        return (
            <DigitalReceipt
                payment={paymentData}
                student={student}
                onClose={() => {
                    setShowReceipt(false);
                    reset();
                    onClose();
                    router.reload();
                }}
            />
        );
    }

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                {/* Background overlay */}
                <div
                    className="fixed inset-0 transition-opacity bg-black/30 backdrop-blur-sm"
                    onClick={onClose}
                />

                {/* Modal panel */}
                <div className="inline-block align-bottom bg-white/60 backdrop-blur-xl rounded-2xl text-left overflow-hidden shadow-lg transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-white/40">
                    <form onSubmit={handleSubmit}>
                        <div className="px-6 pt-6 pb-4">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold leading-6 text-slate-900">
                                    Record Payment
                                </h3>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="text-slate-500 hover:text-slate-700"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Student Info */}
                            <div className="mb-6 p-4 bg-white/40 rounded-lg border border-white/40">
                                <p className="text-sm text-slate-700">Student: <span className="font-semibold text-slate-900">{student.full_name}</span></p>
                                <p className="text-sm text-slate-700 mt-2">
                                    Current Balance: <span className={`font-semibold ${student.balance > 0 ? 'text-red-600' : 'text-green-600'
                                        }`}>
                                        {formatCurrency(student.balance)}
                                    </span>
                                </p>
                            </div>

                            {/* Payment Amount */}
                            <div className="mb-4">
                                <label htmlFor="amount" className="block text-sm font-medium text-slate-900 mb-2">
                                    Payment Amount <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="number"
                                    id="amount"
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    step="0.01"
                                    min="0.01"
                                    className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    required
                                />
                                {errors.amount && (
                                    <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
                                )}
                                {student.balance > 0 && (
                                    <p className="mt-1 text-xs text-slate-600">
                                        Maximum: {formatCurrency(student.balance)}
                                    </p>
                                )}
                            </div>

                            {/* Payment Method */}
                            <div className="mb-4">
                                <label htmlFor="payment_method" className="block text-sm font-medium text-slate-900 mb-2">
                                    Payment Method <span className="text-red-600">*</span>
                                </label>
                                <select
                                    id="payment_method"
                                    value={data.payment_method}
                                    onChange={(e) => setData('payment_method', e.target.value)}
                                    className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    required
                                >
                                    <option value="Cash">Cash</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                    <option value="Cheque">Cheque</option>
                                    <option value="Card">Card</option>
                                    <option value="Other">Other</option>
                                </select>
                                {errors.payment_method && (
                                    <p className="mt-1 text-sm text-red-600">{errors.payment_method}</p>
                                )}
                            </div>

                            {/* Payment Date */}
                            <div className="mb-4">
                                <label htmlFor="payment_date" className="block text-sm font-medium text-slate-900 mb-2">
                                    Payment Date <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="date"
                                    id="payment_date"
                                    value={data.payment_date}
                                    onChange={(e) => setData('payment_date', e.target.value)}
                                    max={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    required
                                />
                                {errors.payment_date && (
                                    <p className="mt-1 text-sm text-red-600">{errors.payment_date}</p>
                                )}
                            </div>

                            {/* Remarks */}
                            <div className="mb-4">
                                <label htmlFor="remarks" className="block text-sm font-medium text-slate-900 mb-2">
                                    Remarks
                                </label>
                                <textarea
                                    id="remarks"
                                    value={data.remarks}
                                    onChange={(e) => setData('remarks', e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                                    placeholder="Payment remarks or notes..."
                                />
                                {errors.remarks && (
                                    <p className="mt-1 text-sm text-red-600">{errors.remarks}</p>
                                )}
                            </div>
                        </div>

                        {/* Modal Actions */}
                        <div className="px-6 py-4 bg-white/40 border-t border-white/40 flex flex-row-reverse space-x-2 space-x-reverse">
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing && (
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                )}
                                {processing ? 'Recording...' : 'Record Payment'}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all border border-white/40"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

/**
 * Digital Receipt Component
 */
function DigitalReceipt({ payment, student, onClose }) {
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
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-LK', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    /**
     * Handle print
     */
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                {/* Background overlay */}
                <div
                    className="fixed inset-0 transition-opacity bg-black/30 backdrop-blur-sm"
                    onClick={onClose}
                />

                {/* Receipt panel */}
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                    {/* Print styles */}
                    <style jsx>{`
                        @media print {
                            body * {
                                visibility: hidden;
                            }
                            .receipt-content, .receipt-content * {
                                visibility: visible;
                            }
                            .receipt-content {
                                position: absolute;
                                left: 0;
                                top: 0;
                                width: 100%;
                            }
                            .no-print {
                                display: none !important;
                            }
                        }
                    `}</style>

                    <div className="receipt-content bg-white p-8">
                        {/* Header */}
                        <div className="text-center mb-8 border-b-2 border-slate-300 pb-6">
                            <h1 className="text-3xl font-bold text-slate-900 mb-2">Payment Receipt</h1>
                            <p className="text-slate-700">Sisira Driving Training School</p>
                        </div>

                        {/* Receipt Details */}
                        <div className="space-y-4 mb-8">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-slate-600">Receipt Number</p>
                                    <p className="text-lg font-semibold text-slate-900">#{payment.id || 'N/A'}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-slate-600">Date</p>
                                    <p className="text-lg font-semibold text-slate-900">{formatDate(payment.payment_date)}</p>
                                </div>
                            </div>

                            <div className="border-t border-slate-200 pt-4">
                                <p className="text-sm text-slate-600 mb-1">Student Name</p>
                                <p className="text-lg font-semibold text-slate-900">{student.full_name}</p>
                            </div>

                            {student.nic && (
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">NIC Number</p>
                                    <p className="text-base text-slate-900">{student.nic}</p>
                                </div>
                            )}

                            <div className="border-t border-slate-200 pt-4">
                                <p className="text-sm text-slate-600 mb-1">Payment Method</p>
                                <p className="text-base font-semibold text-slate-900">{payment.payment_method || 'Cash'}</p>
                            </div>

                            {payment.remarks && (
                                <div>
                                    <p className="text-sm text-slate-600 mb-1">Remarks</p>
                                    <p className="text-base text-slate-900">{payment.remarks}</p>
                                </div>
                            )}
                        </div>

                        {/* Amount Section */}
                        <div className="bg-slate-50 p-6 rounded-lg mb-8">
                            <div className="flex justify-between items-center">
                                <span className="text-xl font-semibold text-slate-900">Amount Paid</span>
                                <span className="text-3xl font-bold text-green-600">{formatCurrency(payment.amount)}</span>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="text-center text-sm text-slate-600 border-t border-slate-200 pt-6">
                            <p>Thank you for your payment!</p>
                            <p className="mt-2">This is a computer-generated receipt.</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="no-print px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-3">
                        <button
                            onClick={handlePrint}
                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all"
                        >
                            Print Receipt
                        </button>
                        <button
                            onClick={onClose}
                            className="px-6 py-2 bg-white hover:bg-slate-100 text-slate-900 rounded-lg font-medium transition-all border border-slate-300"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
