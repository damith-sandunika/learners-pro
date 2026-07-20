import { useState, useEffect } from 'react';
import { useForm, router } from '@inertiajs/react';
import { X, Search, CheckCircle2, DollarSign, History, Clock } from 'lucide-react';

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
        if (selectedStudent) {
            setData('student_id', selectedStudent.id);
        } else {
            setData('student_id', '');
        }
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
                // Check if flash has print_payment_id
                if (page.props.flash?.print_payment_id) {
                    window.open(route('payments.receipt', page.props.flash.print_payment_id), '_blank');
                }
            },
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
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
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-900 transition-colors bg-white hover:bg-slate-100 p-2 rounded-full shadow-sm"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left Column: Student Selection & Info */}
                        <div className="space-y-6">
                            {/* Search Student */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">Search Student</label>
                                <div className="relative mb-3">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search by Name, NIC or Index..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    />
                                </div>
                                
                                {!selectedStudent && (
                                    <div className="border border-slate-200 rounded-xl bg-white max-h-[250px] overflow-y-auto custom-scrollbar p-2 space-y-1">
                                        {students?.filter(student => {
                                            if (!searchQuery) return true;
                                            const query = searchQuery.toLowerCase();
                                            return (
                                                student.full_name?.toLowerCase().includes(query) ||
                                                student.index_number?.toLowerCase().includes(query) ||
                                                student.nic?.toLowerCase().includes(query)
                                            );
                                        }).slice(0, 50).map((student) => (
                                            <div
                                                key={student.id}
                                                onClick={() => setSelectedStudent(student)}
                                                className="p-3 rounded-lg border border-transparent hover:border-indigo-200 hover:bg-indigo-50 cursor-pointer transition-all flex items-center justify-between group"
                                            >
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm">{student.full_name}</p>
                                                    <div className="flex space-x-3 mt-1">
                                                        {student.index_number && <p className="text-xs font-medium text-slate-500">Idx: {student.index_number}</p>}
                                                        {student.nic && <p className="text-xs font-medium text-slate-500">NIC: {student.nic}</p>}
                                                    </div>
                                                </div>
                                                <div className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-indigo-100 flex items-center justify-center">
                                                    <CheckCircle2 className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </div>
                                            </div>
                                        ))}
                                        {students?.length === 0 && (
                                            <div className="p-4 text-center text-slate-500 text-sm font-medium">No students found.</div>
                                        )}
                                    </div>
                                )}

                                {selectedStudent && (
                                    <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 relative">
                                        <button 
                                            onClick={() => setSelectedStudent(null)}
                                            className="absolute top-3 right-3 text-indigo-400 hover:text-indigo-700 bg-white hover:bg-indigo-100 p-1 rounded-full transition-colors"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                        <div className="flex items-center mb-3">
                                            <div className="w-10 h-10 rounded-full bg-indigo-200 text-indigo-700 flex items-center justify-center font-bold text-lg mr-3">
                                                {selectedStudent.full_name?.charAt(0)}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-900">{selectedStudent.full_name}</h4>
                                                <p className="text-xs font-medium text-indigo-600">ID: {selectedStudent.index_number || selectedStudent.id}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3 mt-4">
                                            <div className="bg-white p-3 rounded-lg border border-indigo-100 shadow-sm">
                                                <p className="text-xs font-bold text-slate-500 uppercase">Package Price</p>
                                                <p className="text-sm font-black text-slate-900 mt-1">{formatCurrency(selectedStudent.package_price)}</p>
                                            </div>
                                            <div className="bg-white p-3 rounded-lg border border-indigo-100 shadow-sm">
                                                <p className="text-xs font-bold text-slate-500 uppercase">Paid Amount</p>
                                                <p className="text-sm font-black text-green-600 mt-1">{formatCurrency(selectedStudent.paid_amount)}</p>
                                            </div>
                                            <div className="bg-white p-3 rounded-lg border border-indigo-100 shadow-sm col-span-2">
                                                <p className="text-xs font-bold text-slate-500 uppercase">Current Balance</p>
                                                <p className="text-lg font-black text-red-600 mt-1">{formatCurrency(selectedStudent.balance)}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Payment History Section */}
                            {selectedStudent && (
                                <div>
                                    <h4 className="flex items-center text-sm font-bold text-slate-900 mb-3">
                                        <History className="w-4 h-4 mr-2 text-indigo-600" />
                                        Payment History
                                    </h4>
                                    <div className="border border-slate-200 rounded-xl bg-slate-50 max-h-[250px] overflow-y-auto p-1 custom-scrollbar">
                                        {selectedStudent.payments && selectedStudent.payments.length > 0 ? (
                                            <div className="space-y-1 p-1">
                                                {selectedStudent.payments.map(payment => (
                                                    <div key={payment.id} className={`p-3 rounded-lg bg-white border ${payment.deleted_at ? 'border-red-100 opacity-60' : 'border-slate-200'} flex items-center justify-between`}>
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900">{formatCurrency(payment.amount)}</p>
                                                            <div className="flex items-center text-xs font-medium text-slate-500 mt-0.5">
                                                                <Clock className="w-3 h-3 mr-1" />
                                                                {formatDate(payment.payment_date)}
                                                                {payment.deleted_at && <span className="ml-2 text-red-500 font-bold">(Reversed)</span>}
                                                            </div>
                                                        </div>
                                                        <span className="text-xs font-bold px-2 py-1 bg-slate-100 text-slate-600 rounded">
                                                            {payment.payment_method || 'Cash'}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="p-6 text-center text-slate-400">
                                                <p className="text-sm font-medium">No previous payments.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right Column: Payment Form */}
                        <div>
                            <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-5 h-full flex flex-col">
                                <h4 className="flex items-center text-base font-bold text-slate-900 mb-2">
                                    <DollarSign className="w-5 h-5 mr-2 text-indigo-600" />
                                    Record New Payment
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
                                        {errors.amount && (
                                            <p className="text-xs text-red-600 font-bold mt-1">{errors.amount}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Payment Method <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex space-x-2">
                                            <button
                                                type="button"
                                                onClick={() => setData('payment_method', 'Cash')}
                                                className={`flex-1 py-2.5 rounded-lg font-bold transition-all ${
                                                    data.payment_method === 'Cash'
                                                        ? 'bg-indigo-600 text-white shadow-md border-indigo-600'
                                                        : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
                                                }`}
                                            >
                                                Cash
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setData('payment_method', 'Bank')}
                                                className={`flex-1 py-2.5 rounded-lg font-bold transition-all ${
                                                    data.payment_method === 'Bank'
                                                        ? 'bg-indigo-600 text-white shadow-md border-indigo-600'
                                                        : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
                                                }`}
                                            >
                                                Bank Transfer
                                            </button>
                                        </div>
                                        {errors.payment_method && (
                                            <p className="text-xs text-red-600 font-bold mt-1">{errors.payment_method}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Remarks (Optional)
                                        </label>
                                        <textarea
                                            value={data.remarks}
                                            onChange={(e) => setData('remarks', e.target.value)}
                                            rows="3"
                                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-medium resize-none"
                                            placeholder="Enter any notes about this payment..."
                                        />
                                        {errors.remarks && (
                                            <p className="text-xs text-red-600 font-bold mt-1">{errors.remarks}</p>
                                        )}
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
