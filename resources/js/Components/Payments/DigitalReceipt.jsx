const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-LK', { year: 'numeric', month: 'long', day: 'numeric' });
};

export default function DigitalReceipt({ payment, student, onClose }) {
    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-black/30 backdrop-blur-sm" onClick={onClose} />
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                    <style jsx>{`
                        @media print {
                            body * { visibility: hidden; }
                            .receipt-content, .receipt-content * { visibility: visible; }
                            .receipt-content { position: absolute; left: 0; top: 0; width: 100%; }
                            .no-print { display: none !important; }
                        }
                    `}</style>

                    <div className="receipt-content bg-white p-8">
                        <div className="text-center mb-8 border-b-2 border-slate-300 pb-6">
                            <h1 className="text-3xl font-bold text-slate-900 mb-2">Payment Receipt</h1>
                            <p className="text-slate-700">Sisira Driving Training School</p>
                        </div>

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

                        <div className="bg-slate-50 p-6 rounded-lg mb-8">
                            <div className="flex justify-between items-center">
                                <span className="text-xl font-semibold text-slate-900">Amount Paid</span>
                                <span className="text-3xl font-bold text-green-600">{formatCurrency(payment.amount)}</span>
                            </div>
                        </div>

                        <div className="text-center text-sm text-slate-600 border-t border-slate-200 pt-6">
                            <p>Thank you for your payment!</p>
                            <p className="mt-2">This is a computer-generated receipt.</p>
                        </div>
                    </div>

                    <div className="no-print px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end space-x-3">
                        <button onClick={() => window.print()} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all">
                            Print Receipt
                        </button>
                        <button onClick={onClose} className="px-6 py-2 bg-white hover:bg-slate-100 text-slate-900 rounded-lg font-medium transition-all border border-slate-300">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
