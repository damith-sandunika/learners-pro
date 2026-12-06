import { X, Search, CheckCircle2, History, Clock } from 'lucide-react';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export default function StudentPaymentLookup({ students, searchQuery, setSearchQuery, selectedStudent, setSelectedStudent }) {
    const filtered = students?.filter(student => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return student.full_name?.toLowerCase().includes(q) || student.index_number?.toLowerCase().includes(q) || student.nic?.toLowerCase().includes(q);
    }).slice(0, 50) || [];

    return (
        <div className="space-y-6">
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

                {!selectedStudent ? (
                    <div className="border border-slate-200 rounded-xl bg-white max-h-[250px] overflow-y-auto custom-scrollbar p-2 space-y-1">
                        {filtered.map((student) => (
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
                        {students?.length === 0 && <div className="p-4 text-center text-slate-500 text-sm font-medium">No students found.</div>}
                    </div>
                ) : (
                    <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 relative">
                        <button onClick={() => setSelectedStudent(null)} className="absolute top-3 right-3 text-indigo-400 hover:text-indigo-700 bg-white hover:bg-indigo-100 p-1 rounded-full transition-colors">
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

            {selectedStudent && (
                <div>
                    <h4 className="flex items-center text-sm font-bold text-slate-900 mb-3">
                        <History className="w-4 h-4 mr-2 text-indigo-600" />Payment History
                    </h4>
                    <div className="border border-slate-200 rounded-xl bg-slate-50 max-h-[250px] overflow-y-auto p-1 custom-scrollbar">
                        {selectedStudent.payments?.length > 0 ? (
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
                                        <span className="text-xs font-bold px-2 py-1 bg-slate-100 text-slate-600 rounded">{payment.payment_method || 'Cash'}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-6 text-center text-slate-400"><p className="text-sm font-medium">No previous payments.</p></div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
