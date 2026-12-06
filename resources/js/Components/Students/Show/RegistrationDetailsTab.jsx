import { useForm } from "@inertiajs/react";
import { useState } from "react";
import { ClipboardList, Pencil, X } from "lucide-react";

const toDateInput = (val) => (val ? String(val).slice(0, 10) : "");

export default function RegistrationDetailsTab({ student, isAdmin = false, formatDate }) {
    const [showEditModal, setShowEditModal] = useState(false);

    const { data, setData, patch, processing, errors, reset } = useForm({
        full_name: student.full_name || "",
        nic: student.nic || "",
        date_of_birth: toDateInput(student.date_of_birth),
        phone: student.phone || "",
        email: student.email || "",
        address: student.address || "",
        admission_date: toDateInput(student.admission_date),
        bc_number: student.bc_number || "",
        medical_report_number: student.medical_report_number || "",
        index_number: student.index_number || "",
        package_price: student.package_price ?? "",
        edit_reason: "",
        stay_on_tab: true,
    });

    const handleOpenEdit = () => {
        setData({
            full_name: student.full_name || "",
            nic: student.nic || "",
            date_of_birth: toDateInput(student.date_of_birth),
            phone: student.phone || "",
            email: student.email || "",
            address: student.address || "",
            admission_date: toDateInput(student.admission_date),
            bc_number: student.bc_number || "",
            medical_report_number: student.medical_report_number || "",
            index_number: student.index_number || "",
            package_price: student.package_price ?? "",
            edit_reason: "",
            stay_on_tab: true,
        });
        setShowEditModal(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        patch(route("students.update", student.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowEditModal(false);
                reset("edit_reason");
            },
        });
    };

    const inputCls =
        "w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";

    return (
        <div className="space-y-4 md:space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                <div className="flex items-center justify-between gap-3 mb-6 border-b border-slate-100 pb-4">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                            <ClipboardList className="w-5 h-5" />
                        </div>
                        <h3 className="text-sm md:text-base font-bold text-slate-900">
                            Registration Information
                        </h3>
                    </div>
                    {isAdmin && (
                        <button
                            type="button"
                            onClick={handleOpenEdit}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
                        >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit Details</span>
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">Full Name</p>
                            <p className="text-sm font-bold text-slate-900">{student.full_name}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">NIC Number</p>
                            <p className="text-sm font-bold text-slate-900">{student.nic || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">Date of Birth</p>
                            <p className="text-sm font-bold text-slate-900">
                                {student.date_of_birth ? formatDate(student.date_of_birth) : "N/A"}
                            </p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">Phone Number</p>
                            <p className="text-sm font-bold text-slate-900">{student.phone || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">Email Address</p>
                            <p className="text-sm font-bold text-slate-900">{student.email || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">Address</p>
                            <p className="text-sm font-bold text-slate-900 whitespace-pre-wrap">
                                {student.address || "N/A"}
                            </p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">Admission Date</p>
                            <p className="text-sm font-bold text-slate-900">
                                {student.admission_date ? formatDate(student.admission_date) : "N/A"}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">BC Number</p>
                            <p className="text-sm font-bold text-slate-900">{student.bc_number || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">Medical Report Number</p>
                            <p className="text-sm font-bold text-slate-900">
                                {student.medical_report_number || "N/A"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {showEditModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4 py-6">
                        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" onClick={() => setShowEditModal(false)} />
                        <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden">
                            <div className="px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-extrabold">Edit Registration Details</h3>
                                    <p className="text-xs text-indigo-100">Changes are logged for Company Owner audit review</p>
                                </div>
                                <button type="button" onClick={() => setShowEditModal(false)} className="p-1.5 rounded-lg hover:bg-white/15 transition">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                                        <input type="text" required value={data.full_name} onChange={(e) => setData("full_name", e.target.value)} className={inputCls} />
                                        {errors.full_name && <p className="text-xs text-rose-600 mt-1">{errors.full_name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Index Number</label>
                                        <input type="text" value={data.index_number} onChange={(e) => setData("index_number", e.target.value)} className={inputCls} />
                                        {errors.index_number && <p className="text-xs text-rose-600 mt-1">{errors.index_number}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">NIC Number</label>
                                        <input type="text" value={data.nic} onChange={(e) => setData("nic", e.target.value)} className={inputCls} />
                                        {errors.nic && <p className="text-xs text-rose-600 mt-1">{errors.nic}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Date of Birth</label>
                                        <input type="date" value={data.date_of_birth} onChange={(e) => setData("date_of_birth", e.target.value)} className={inputCls} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                                        <input type="text" value={data.phone} onChange={(e) => setData("phone", e.target.value)} className={inputCls} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                                        <input type="email" value={data.email} onChange={(e) => setData("email", e.target.value)} className={inputCls} />
                                        {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Admission Date</label>
                                        <input type="date" value={data.admission_date} onChange={(e) => setData("admission_date", e.target.value)} className={inputCls} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Package Price (LKR)</label>
                                        <input type="number" step="0.01" min="0" value={data.package_price} onChange={(e) => setData("package_price", e.target.value)} className={inputCls} />
                                        {errors.package_price && <p className="text-xs text-rose-600 mt-1">{errors.package_price}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">BC Number</label>
                                        <input type="text" value={data.bc_number} onChange={(e) => setData("bc_number", e.target.value)} className={inputCls} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">Medical Report Number</label>
                                        <input type="text" value={data.medical_report_number} onChange={(e) => setData("medical_report_number", e.target.value)} className={inputCls} />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Address</label>
                                    <textarea rows={2} value={data.address} onChange={(e) => setData("address", e.target.value)} className={inputCls} />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Change (Optional)</label>
                                    <input type="text" value={data.edit_reason} onChange={(e) => setData("edit_reason", e.target.value)} placeholder="e.g. Corrected NIC / phone number" className={inputCls} />
                                </div>
                                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                                    <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50">
                                        Cancel
                                    </button>
                                    <button type="submit" disabled={processing} className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs disabled:opacity-50">
                                        {processing ? "Saving..." : "Save Changes"}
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
