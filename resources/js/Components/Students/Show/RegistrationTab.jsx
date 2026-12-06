import { useForm } from "@inertiajs/react";
import { useState } from "react";
import { CheckCircle2, DollarSign, FileText, Pencil, X } from "lucide-react";

const toDateInput = (val) => (val ? String(val).slice(0, 10) : "");

export default function RegistrationTab({
    student,
    isAdmin,
    currentStep,
    formatDate,
    formatCurrency,
    onStepProgression,
}) {
    const [editingPayment, setEditingPayment] = useState(null);

    const { data, setData, patch, processing, errors, reset } = useForm({
        amount: "",
        payment_method: "Cash",
        payment_date: "",
        remarks: "",
        edit_reason: "",
    });

    const openEditModal = (payment) => {
        setEditingPayment(payment);
        setData({
            amount: payment.amount ?? "",
            payment_method: payment.payment_method || "Cash",
            payment_date: toDateInput(payment.payment_date),
            remarks: payment.remarks || "",
            edit_reason: "",
        });
    };

    const handleUpdatePayment = (e) => {
        e.preventDefault();
        if (!editingPayment) return;
        patch(route("payments.update", editingPayment.id), {
            preserveScroll: true,
            onSuccess: () => {
                setEditingPayment(null);
                reset();
            },
        });
    };

    return (
        <div className="space-y-4 md:space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100 p-4 md:p-6 flex items-center justify-between">
                    <div>
                        <h3 className="text-sm sm:text-lg lg:text-xl font-black text-emerald-900">
                            💳 Payment History
                        </h3>
                        <p className="text-xs sm:text-sm text-emerald-700 mt-1 font-medium">
                            Student's Transaction Records and Receipts
                        </p>
                    </div>
                    <div className="hidden sm:block p-3 bg-white rounded-xl shadow-sm">
                        <DollarSign className="w-8 h-8 text-emerald-500" />
                    </div>
                </div>

                <div className="p-4 md:p-6">
                    {student.payments && student.payments.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Receipt No</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Method</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {student.payments.map((payment) => (
                                        <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                                                {formatDate(payment.payment_date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold">
                                                #{String(payment.id).padStart(6, "0")}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-black text-emerald-600">
                                                {formatCurrency(payment.amount)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
                                                    {payment.payment_method || "Cash"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                {isAdmin && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(payment)}
                                                        className="inline-flex items-center px-3 py-1.5 border border-amber-200 text-xs font-bold rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors shadow-sm"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5 mr-1" />
                                                        Edit
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => window.open(route("payments.receipt", payment.id), "_blank")}
                                                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-bold rounded-lg text-indigo-700 bg-indigo-100 hover:bg-indigo-200 transition-colors shadow-sm"
                                                >
                                                    <FileText className="w-3.5 h-3.5 mr-1.5" />
                                                    Print Receipt
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                            <DollarSign className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <h3 className="text-lg font-bold text-slate-900 mb-1">No Payments Yet</h3>
                            <p className="text-slate-500 font-medium">
                                Record a payment to see the transaction history here.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {isAdmin && currentStep === "registration" && (
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-2">Move to Next Step</h3>
                    <p className="text-sm font-medium text-slate-500 mb-6 max-w-md mx-auto">
                        The student's registration is complete. You can now move them to the Written Exam stage.
                    </p>
                    <button
                        onClick={() => onStepProgression("written_exam")}
                        className="inline-flex items-center space-x-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all duration-200 shadow-md hover:shadow-xl"
                    >
                        <span>Proceed to Written Exam</span>
                    </button>
                </div>
            )}

            {editingPayment && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4 py-6">
                        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setEditingPayment(null)} />
                        <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
                            <div className="px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold">Edit Payment #{String(editingPayment.id).padStart(6, "0")}</h3>
                                    <p className="text-xs text-amber-100">Changes are tracked in Owner Audit Logs</p>
                                </div>
                                <button type="button" onClick={() => setEditingPayment(null)} className="p-1.5 rounded-lg hover:bg-white/15">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleUpdatePayment} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Amount (LKR) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        required
                                        value={data.amount}
                                        onChange={(e) => setData("amount", e.target.value)}
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                    {errors.amount && <p className="text-xs text-rose-600 mt-1">{errors.amount}</p>}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Method *</label>
                                        <select
                                            value={data.payment_method}
                                            onChange={(e) => setData("payment_method", e.target.value)}
                                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                        >
                                            <option value="Cash">Cash</option>
                                            <option value="Bank">Bank</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Date *</label>
                                        <input
                                            type="date"
                                            required
                                            value={data.payment_date}
                                            onChange={(e) => setData("payment_date", e.target.value)}
                                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Remarks</label>
                                    <textarea
                                        rows={2}
                                        value={data.remarks}
                                        onChange={(e) => setData("remarks", e.target.value)}
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Edit (Optional)</label>
                                    <input
                                        type="text"
                                        value={data.edit_reason}
                                        onChange={(e) => setData("edit_reason", e.target.value)}
                                        placeholder="e.g. Wrong amount entered"
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                    <button type="button" onClick={() => setEditingPayment(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={processing} className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs disabled:opacity-50">
                                        {processing ? "Saving..." : "Update Payment"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
