import { useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { X } from 'lucide-react';
import DigitalReceipt from '@/Components/Payments/DigitalReceipt';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

export default function PaymentModal({ student, onClose }) {
    const [showReceipt, setShowReceipt] = useState(false);
    const [paymentData] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: student.id,
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'Cash',
        remarks: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write('<html><body style="display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;"><h3>Processing Payment...</h3></body></html>');
        }

        post(route('payments.store'), {
            preserveScroll: true,
            onSuccess: (page) => {
                const paymentId = page.props.flash?.print_payment_id;
                if (paymentId && printWindow) {
                    printWindow.location.href = route('payments.receipt', paymentId);
                } else if (printWindow) {
                    printWindow.close();
                }
                reset();
                onClose();
                router.reload({ preserveScroll: true });
            },
            onError: () => {
                if (printWindow) printWindow.close();
            },
        });
    };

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

    const inputCls = 'w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent';

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-black/30 backdrop-blur-sm" onClick={onClose} />
                <div className="inline-block align-bottom bg-white/60 backdrop-blur-xl rounded-2xl text-left overflow-hidden shadow-lg transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-white/40">
                    <form onSubmit={handleSubmit}>
                        <div className="px-6 pt-6 pb-4">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold leading-6 text-slate-900">Record Payment</h3>
                                <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-700">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="mb-6 p-4 bg-white/40 rounded-lg border border-white/40">
                                <p className="text-sm text-slate-700">Student: <span className="font-semibold text-slate-900">{student.full_name}</span></p>
                                <p className="text-sm text-slate-700 mt-2">
                                    Current Balance:{' '}
                                    <span className={`font-semibold ${student.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                        {formatCurrency(student.balance)}
                                    </span>
                                </p>
                            </div>

                            <div className="mb-4">
                                <label htmlFor="amount" className="block text-sm font-medium text-slate-900 mb-2">
                                    Payment Amount <span className="text-red-600">*</span>
                                </label>
                                <input id="amount" type="number" value={data.amount} onChange={(e) => setData('amount', e.target.value)} step="0.01" min="0.01" className={inputCls} required />
                                {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount}</p>}
                                {student.balance > 0 && <p className="mt-1 text-xs text-slate-600">Maximum: {formatCurrency(student.balance)}</p>}
                            </div>

                            <div className="mb-4">
                                <label htmlFor="payment_method" className="block text-sm font-medium text-slate-900 mb-2">
                                    Payment Method <span className="text-red-600">*</span>
                                </label>
                                <select id="payment_method" value={data.payment_method} onChange={(e) => setData('payment_method', e.target.value)} className={inputCls} required>
                                    <option value="Cash">Cash</option>
                                    <option value="Bank">Bank</option>
                                </select>
                                {errors.payment_method && <p className="mt-1 text-sm text-red-600">{errors.payment_method}</p>}
                            </div>

                            <div className="mb-4">
                                <label htmlFor="payment_date" className="block text-sm font-medium text-slate-900 mb-2">
                                    Payment Date <span className="text-red-600">*</span>
                                </label>
                                <input
                                    id="payment_date"
                                    type="date"
                                    value={data.payment_date}
                                    onChange={(e) => setData('payment_date', e.target.value)}
                                    max={new Date().toISOString().split('T')[0]}
                                    className={inputCls}
                                    required
                                />
                                {errors.payment_date && <p className="mt-1 text-sm text-red-600">{errors.payment_date}</p>}
                            </div>

                            <div className="mb-4">
                                <label htmlFor="remarks" className="block text-sm font-medium text-slate-900 mb-2">Remarks</label>
                                <textarea id="remarks" value={data.remarks} onChange={(e) => setData('remarks', e.target.value)} rows={3} className={`${inputCls} resize-none`} placeholder="Payment remarks or notes..." />
                                {errors.remarks && <p className="mt-1 text-sm text-red-600">{errors.remarks}</p>}
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-white/40 border-t border-white/40 flex flex-row-reverse space-x-2 space-x-reverse">
                            <button type="submit" disabled={processing} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                {processing ? 'Recording...' : 'Record Payment'}
                            </button>
                            <button type="button" onClick={onClose} className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all border border-white/40">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
