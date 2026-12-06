import { useState, useEffect } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { X, DollarSign } from 'lucide-react';
import StudentPaymentLookup from '@/Components/Payments/StudentPaymentLookup';

export default function NewPaymentModal({ isOpen, onClose, students, bankAccounts = [] }) {
    const { shiftStatus = {} } = usePage()?.props || {};
    const hasOpenCashBook = !!shiftStatus.has_open_cash_book;
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(null);

    const methods = [
        ...(hasOpenCashBook ? [{ val: 'Cash', label: 'Cash' }] : []),
        { val: 'Card', label: 'Card' },
        { val: 'Bank Transfer', label: 'Bank Transfer' },
        { val: 'Credit', label: 'Credit' },
    ];

    const defaultBankId = bankAccounts.find((b) => b.is_default)?.id || bankAccounts[0]?.id || '';

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: '',
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: hasOpenCashBook ? 'Cash' : 'Card',
        company_bank_account_id: defaultBankId,
        remarks: '',
    });

    useEffect(() => {
        setData('student_id', selectedStudent ? selectedStudent.id : '');
    }, [selectedStudent]);

    useEffect(() => {
        if (!isOpen) {
            reset();
            setSelectedStudent(null);
            setSearchQuery('');
        }
    }, [isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('payments.store'), {
            preserveScroll: true,
            onSuccess: (page) => {
                onClose();
                if (page.props.flash?.print_payment_id) {
                    window.open(route('payments.receipt', page.props.flash.print_payment_id), '_blank');
                }
            },
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white/95 backdrop-blur-2xl border border-slate-300 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-200 bg-slate-50 sticky top-0 z-10 flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900">New Payment</h3>
                        <p className="text-sm text-slate-500 font-medium mt-1">Record a new payment for a student</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition-colors bg-white hover:bg-slate-100 p-2 rounded-full shadow-sm">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <StudentPaymentLookup
                            students={students}
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                            selectedStudent={selectedStudent}
                            setSelectedStudent={setSelectedStudent}
                        />

                        <div>
                            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-5 h-full flex flex-col">
                                <h4 className="flex items-center text-base font-bold text-slate-900 mb-2">
                                    <DollarSign className="w-5 h-5 mr-2 text-indigo-600" />Record New Payment
                                </h4>

                                <div className="space-y-5 flex-1">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Payment Amount <span className="text-red-500">*</span>
                                        </label>
                                        <div className="relative">
                                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                <span className="text-slate-500 font-bold">Rs.</span>
                                            </div>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={data.amount}
                                                onChange={(e) => setData('amount', e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-black"
                                                placeholder="0.00"
                                                required
                                            />
                                        </div>
                                        {errors.amount && <p className="text-xs text-red-600 font-bold mt-1">{errors.amount}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Payment Method <span className="text-red-500">*</span>
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {methods.map(({ val, label }) => (
                                                <button
                                                    key={val}
                                                    type="button"
                                                    onClick={() => setData('payment_method', val)}
                                                    className={`py-2.5 px-2 rounded-lg text-xs font-bold transition-all ${
                                                        data.payment_method === val
                                                            ? 'bg-indigo-600 text-white shadow-md border-indigo-600'
                                                            : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
                                                    }`}
                                                >
                                                    {label}
                                                </button>
                                            ))}
                                        </div>
                                        {errors.payment_method && <p className="text-xs text-red-600 font-bold mt-1">{errors.payment_method}</p>}
                                    </div>

                                    {(data.payment_method === 'Card' || data.payment_method === 'Bank Transfer') && bankAccounts.length > 0 && (
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">Deposit to Bank Account</label>
                                            <select
                                                value={data.company_bank_account_id}
                                                onChange={(e) => setData('company_bank_account_id', e.target.value)}
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                                            >
                                                {bankAccounts.map((b) => (
                                                    <option key={b.id} value={b.id}>{b.bank_name} ({b.account_number})</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">Remarks (Optional)</label>
                                        <textarea
                                            value={data.remarks}
                                            onChange={(e) => setData('remarks', e.target.value)}
                                            rows="3"
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-medium resize-none"
                                            placeholder="Enter any notes about this payment..."
                                        />
                                        {errors.remarks && <p className="text-xs text-red-600 font-bold mt-1">{errors.remarks}</p>}
                                    </div>

                                    {errors.student_id && (
                                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                            <p className="text-xs text-red-600 font-bold">Please select a student.</p>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-slate-100 mt-auto">
                                    <button
                                        type="submit"
                                        disabled={processing || !selectedStudent || !data.amount}
                                        className="w-full px-6 py-3.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-black text-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                    >
                                        {processing ? 'Processing...' : 'Process Payment'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
