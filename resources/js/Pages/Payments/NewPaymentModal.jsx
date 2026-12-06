import { useState, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { X, DollarSign } from 'lucide-react';
import StudentPaymentLookup from '@/Components/Payments/StudentPaymentLookup';

export default function NewPaymentModal({ isOpen, onClose, students }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: '',
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        payment_method: 'Cash',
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
                                        <div className="flex space-x-2">
                                            {[{ val: 'Cash', label: 'Cash' }, { val: 'Bank', label: 'Bank Transfer' }].map(({ val, label }) => (
                                                <button
                                                    key={val}
                                                    type="button"
                                                    onClick={() => setData('payment_method', val)}
                                                    className={`flex-1 py-2.5 rounded-lg font-bold transition-all ${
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
