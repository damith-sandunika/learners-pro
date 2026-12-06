import { Link } from "@inertiajs/react";
import {
    Archive,
    Calendar,
    CheckCircle2,
    Clock,
    DollarSign,
    FileText,
    User,
} from "lucide-react";

const getProfilePictureUrl = (pic) => (pic ? `/storage/${pic}` : null);

export default function StudentHeaderCard({
    student,
    isAdmin,
    formatDate,
    onAddPayment,
    progressTabs,
    activeTab,
    setActiveTab,
    currentStep,
}) {
    const profilePicUrl = getProfilePictureUrl(student.profile_picture);

    return (
        <>
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden relative mb-4">
                <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50" />
                <div className="p-3 md:p-5 relative pt-10 md:pt-10">
                    <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
                        <div className="flex flex-col md:flex-row items-center md:items-end space-y-4 md:space-y-0 md:space-x-6 w-full md:w-auto">
                            <div className="relative">
                                {profilePicUrl && (
                                    <img
                                        src={profilePicUrl}
                                        alt={student.full_name}
                                        className="w-20 h-20 md:w-24 md:h-24 rounded-2xl object-cover border-4 border-white shadow-sm bg-white relative z-10"
                                        onError={(e) => {
                                            e.target.style.display = "none";
                                            e.target.nextSibling.style.display = "flex";
                                        }}
                                    />
                                )}
                                <div
                                    className={`${student.profile_picture ? "hidden" : "flex"} w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 items-center justify-center shadow-sm border-4 border-white relative z-10`}
                                >
                                    <User className="w-10 h-10 md:w-12 md:h-12 text-white opacity-90" />
                                </div>
                            </div>
                            <div className="text-center md:text-left">
                                <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-3 mb-3">
                                    <h1 className="text-lg md:text-xl font-black text-slate-900 tracking-tight">
                                        {student.full_name}
                                    </h1>
                                    {student.is_archived && (
                                        <span className="inline-flex items-center space-x-1 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-bold border border-orange-300 shadow-sm">
                                            <Archive className="w-4 h-4" />
                                            <span>Archived</span>
                                        </span>
                                    )}
                                </div>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 md:gap-4">
                                    <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg shadow-sm">
                                        <FileText className="w-4 h-4 text-indigo-600" />
                                        <span className="text-sm font-bold text-slate-700">
                                            {student.nic || "No NIC"}
                                        </span>
                                    </div>
                                    <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg shadow-sm">
                                        <Calendar className="w-4 h-4 text-blue-600" />
                                        <span className="text-sm font-bold text-slate-700">
                                            {formatDate(student.admission_date)}
                                        </span>
                                    </div>
                                    {student.branch && (
                                        <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg shadow-sm">
                                            <div className="w-2 h-2 rounded-full bg-purple-600" />
                                            <span className="text-sm font-bold text-slate-700">
                                                {student.branch.name}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-center md:items-end space-y-3 w-full md:w-auto pb-2">
                            <span
                                className={`inline-flex items-center px-2 py-1 text-xs font-bold uppercase tracking-widest rounded-full shadow-sm border ${
                                    student.status === "active"
                                        ? "bg-green-50 text-green-700 border-green-200"
                                        : student.status === "completed"
                                          ? "bg-blue-50 text-blue-700 border-blue-200"
                                          : student.status === "suspended"
                                            ? "bg-red-50 text-red-700 border-red-200"
                                            : "bg-slate-50 text-slate-700 border-slate-200"
                                }`}
                            >
                                <div
                                    className={`w-2 h-2 rounded-full mr-2 ${
                                        student.status === "active"
                                            ? "bg-green-500"
                                            : student.status === "completed"
                                              ? "bg-blue-500"
                                              : student.status === "suspended"
                                                ? "bg-red-500"
                                                : "bg-slate-500"
                                    }`}
                                />
                                {student.status}
                            </span>
                            {isAdmin && (
                                <button
                                    onClick={onAddPayment}
                                    className="inline-flex items-center space-x-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold transition-all shadow-md hover:shadow-xl w-full md:w-auto justify-center"
                                >
                                    <DollarSign className="w-4 h-4" />
                                    <span>Add Payment</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                <div className="border-b border-slate-200">
                    <nav className="flex flex-wrap space-x-2 md:space-x-8 px-4 md:px-6" aria-label="Progress Tabs">
                        {progressTabs.map((tab, stepIndex) => {
                            const isActive = activeTab === tab.id;
                            const currentIndex = progressTabs.findIndex((t) => t.id === currentStep);
                            const isCompleted = stepIndex < currentIndex;
                            const isCurrent = stepIndex === currentIndex;

                            return (
                                <Link
                                    key={tab.id}
                                    href={route("students.show", { student: student.id, tab: tab.id })}
                                    preserveState
                                    preserveScroll
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-bold text-sm transition-all ${
                                        isActive
                                            ? "border-indigo-500 text-slate-900"
                                            : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                                    }`}
                                >
                                    <span className="text-lg">{tab.emoji}</span>
                                    <span>{tab.name}</span>
                                    {isCompleted && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                                    {isCurrent && <Clock className="w-4 h-4 text-blue-600" />}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>
        </>
    );
}
