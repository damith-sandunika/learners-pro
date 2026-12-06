import { useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { Banknote, Building2, Calendar, CreditCard, FileText, X } from 'lucide-react';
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

    const balance = Number(student.balance || 0);

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 py-6">
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity" onClick={onClose} />
                <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
                    <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                                <CreditCard className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold">Record Payment</h3>
                                <p className="text-xs text-emerald-100">Collect student fee &amp; generate receipt</p>
                            </div>
                        </div>
                        <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/15 transition">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="p-6 space-y-5">
                            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Student</p>
                                    <p className="text-sm font-extrabold text-slate-900 mt-0.5">{student.full_name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Current Balance</p>
                                    <p className={`text-base font-black mt-0.5 ${balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                                        {formatCurrency(balance)}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label htmlFor="amount" className="text-xs font-bold text-slate-700">
                                        Payment Amount (LKR) <span className="text-rose-600">*</span>
                                    </label>
                                    {balance > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setData('amount', String(balance))}
                                            className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-0.5 rounded-full transition"
                                        >
                                            Pay Full ({formatCurrency(balance)})
                                        </button>
                                    )}
                                </div>
                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400">LKR</span>
                                    <input
                                        id="amount"
                                        type="number"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        step="0.01"
                                        min="0.01"
                                        placeholder="0.00"
                                        className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                        required
                                    />
                                </div>
                                {errors.amount && <p className="mt-1 text-xs text-rose-600">{errors.amount}</p>}
                                {balance > 0 && <p className="mt-1 text-[11px] text-slate-500">Maximum payable: {formatCurrency(balance)}</p>}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                                        Payment Method <span className="text-rose-600">*</span>
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { value: 'Cash', label: 'Cash', Icon: Banknote },
                                            { value: 'Bank', label: 'Bank', Icon: Building2 },
                                        ].map(({ value, label, Icon }) => {
                                            const active = data.payment_method === value;
                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() => setData('payment_method', value)}
                                                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                                                        active
                                                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-xs'
                                                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                                                    }`}
                                                >
                                                    <Icon className="w-4 h-4" />
                                                    <span>{label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {errors.payment_method && <p className="mt-1 text-xs text-rose-600">{errors.payment_method}</p>}
                                </div>

                                <div>
                                    <label htmlFor="payment_date" className="block text-xs font-bold text-slate-700 mb-1.5">
                                        Payment Date <span className="text-rose-600">*</span>
                                    </label>
                                    <div className="relative">
                                        <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <input
                                            id="payment_date"
                                            type="date"
                                            value={data.payment_date}
                                            onChange={(e) => setData('payment_date', e.target.value)}
                                            max={new Date().toISOString().split('T')[0]}
                                            className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                            required
                                        />
                                    </div>
                                    {errors.payment_date && <p className="mt-1 text-xs text-rose-600">{errors.payment_date}</p>}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="remarks" className="block text-xs font-bold text-slate-700 mb-1.5">
                                    <span className="inline-flex items-center gap-1"><FileText className="w-3.5 h-3.5 text-slate-400" /> Remarks</span>
                                </label>
                                <textarea
                                    id="remarks"
                                    value={data.remarks}
                                    onChange={(e) => setData('remarks', e.target.value)}
                                    rows={2}
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 resize-none"
                                    placeholder="Payment remarks or notes..."
                                />
                                {errors.remarks && <p className="mt-1 text-xs text-rose-600">{errors.remarks}</p>}
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
                            <button type="button" onClick={onClose} className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition">
                                Cancel
                            </button>
                            <button type="submit" disabled={processing} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition disabled:opacity-50 disabled:cursor-not-allowed">
                                {processing ? 'Recording...' : 'Record Payment'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
