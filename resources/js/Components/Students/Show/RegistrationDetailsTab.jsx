import { ClipboardList } from "lucide-react";

export default function RegistrationDetailsTab({ student, formatDate }) {
    return (
        <div className="space-y-4 md:space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                <div className="flex items-center space-x-3 mb-6 border-b border-slate-100 pb-4">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                        <ClipboardList className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm md:text-base font-bold text-slate-900">
                        Registration Information
                    </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-4">
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">Full Name</p>
                            <p className="text-sm font-bold text-slate-900">{student.full_name}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 mb-1">NIC Number</p>
                            <p className="text-sm font-bold text-slate-900">{student.nic}</p>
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
                            <p className="text-sm font-bold text-slate-900">{student.phone}</p>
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
        </div>
    );
}
