/**
 * Student Progress Page
 *
 * Shows 4-step progress stepper with detailed current stage information.
 *
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router } from "@inertiajs/react";
import { useState, useEffect } from "react";
import ProgressStepper from "@/Components/ProgressStepper";
import {
    CheckCircle2,
    Clock,
    FileText,
    BookOpen,
    Car,
    Award,
    ClipboardList,
    Lock,
    Upload,
    Eye,
    Trash2,
} from "lucide-react";

export default function Progress({
    student,
    categoryTasks = [],
    categoriesWithTasks = [],
    examTasks = [],
}) {
    const [activeTab, setActiveTab] = useState("registration");
    const [activeCategoryTab, setActiveCategoryTab] = useState(null);

    /**
     * Safe route helper with fallback
     */
    const getRoute = (routeName, param = null) => {
        try {
            // Try using global route function (from Ziggy via @routes)
            if (
                typeof window !== "undefined" &&
                typeof window.route === "function"
            ) {
                if (param !== null && param !== undefined) {
                    // Handle route model binding (e.g., route('documents.store', studentId))
                    // or single parameter routes (e.g., route('documents.view', docId))
                    if (typeof param === "object" && param.id) {
                        return window.route(routeName, param.id);
                    }
                    return window.route(routeName, param);
                }
                return window.route(routeName);
            }
            // Fallback check
            if (typeof route === "function") {
                if (param !== null && param !== undefined) {
                    return route(routeName, param);
                }
                return route(routeName);
            }
        } catch (e) {
            console.warn(`Route ${routeName} not found:`, e);
        }
        // Fallback to simple path conversion
        const parts = routeName.split(".");
        if (parts.length > 1 && parts[1] === "index") {
            return `/${parts[0]}`;
        }
        let path = parts.join("/");
        // Handle route model binding in fallback (e.g., documents.store with student param)
        if (param !== null && param !== undefined) {
            if (routeName === "documents.store" && typeof param === "number") {
                path = `students/${param}/documents`;
            } else if (
                routeName.includes("documents") &&
                typeof param === "number"
            ) {
                path = path.replace("documents", `documents/${param}`);
            }
        }
        return `/${path}`;
    };

    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    if (!student) {
        return (
            <AuthenticatedLayout>
                <Head title="My Progress - Sisira Driving Training School" />
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                    <p className="text-slate-900 font-bold">
                        Student profile not found.
                    </p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const currentStep = student.current_step || "registration";

    // Progress tabs
    const progressTabs = [
        {
            id: "registration",
            name: "Registration",
            emoji: "📌",
            icon: FileText,
        },
        {
            id: "written_exam",
            name: "Written Exam",
            emoji: "📝",
            icon: ClipboardList,
        },
        { id: "trial", name: "Trial", emoji: "🚗", icon: Car },
        {
            id: "license_issued",
            name: "License Issued",
            emoji: "✅",
            icon: Award,
        },
    ];

    // Set initial tab to current step on mount
    useEffect(() => {
        if (!activeTab || !progressTabs.find((t) => t.id === activeTab)) {
            setActiveTab(currentStep);
        }
    }, [currentStep]);

    // Initialize active category tab when categories load
    useEffect(() => {
        if (
            categoriesWithTasks &&
            categoriesWithTasks.length > 0 &&
            !activeCategoryTab
        ) {
            setActiveCategoryTab(categoriesWithTasks[0].id);
        }
    }, [categoriesWithTasks, activeCategoryTab]);

    // Check if a step is locked (can't access future steps)
    const isStepLocked = (stepId) => {
        const stepOrder = [
            "registration",
            "written_exam",
            "trial",
            "license_issued",
        ];
        const stepIndex = stepOrder.indexOf(stepId);
        const currentIndex = stepOrder.indexOf(currentStep);
        return stepIndex > currentIndex;
    };

    return (
        <AuthenticatedLayout>
            <Head title="My Progress - Sisira Driving Training School" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                        My Progress
                    </h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">
                        Manage Your Progress
                    </p>
                </div>
            </div>

            <div className="space-y-6 max-w-7xl mx-auto">
                {/* Progress Stepper */}
                <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-4 md:p-6">
                    <ProgressStepper
                        currentStep={currentStep}
                        isStudent={true}
                    />
                </div>

                {/* Progress Tabs Navigation */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="border-b border-slate-200">
                        <nav
                            className="flex flex-wrap space-x-2 md:space-x-8 px-4 md:px-6"
                            aria-label="Progress Tabs"
                        >
                            {progressTabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                const stepIndex = progressTabs.findIndex(
                                    (t) => t.id === tab.id,
                                );
                                const currentIndex = progressTabs.findIndex(
                                    (t) => t.id === currentStep,
                                );
                                const isCompleted = stepIndex < currentIndex;
                                const isCurrent = stepIndex === currentIndex;
                                const isLocked = isStepLocked(tab.id);

                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() =>
                                            !isLocked && setActiveTab(tab.id)
                                        }
                                        disabled={isLocked}
                                        className={`
                                            flex items-center space-x-2 py-4 px-1 border-b-2 font-bold text-sm transition-all
                                            ${
                                                isLocked
                                                    ? "border-transparent text-slate-400 cursor-not-allowed opacity-50 blur-sm"
                                                    : isActive
                                                      ? "border-indigo-500 text-slate-900"
                                                      : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300 cursor-pointer"
                                            }
                                        `}
                                        title={
                                            isLocked
                                                ? "This step is locked. Complete previous steps first."
                                                : `View ${tab.name}`
                                        }
                                    >
                                        <span className="text-lg">
                                            {tab.emoji}
                                        </span>
                                        <span>{tab.name}</span>
                                        {isLocked && (
                                            <Lock className="w-4 h-4" />
                                        )}
                                        {isCompleted && !isLocked && (
                                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                                        )}
                                        {isCurrent && !isLocked && (
                                            <Clock className="w-4 h-4 text-blue-600" />
                                        )}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                {/* Registration Tab Content - STUDENT VIEW */}
                {activeTab === "registration" && (
                    <div className="space-y-6">
                        {/* If Step 1 is completed (current_step !== 'registration'), show success message */}
                        {currentStep !== "registration" ? (
                            <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-6 md:p-12 text-center">
                                <div className="space-y-4">
                                    <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto mb-4" />
                                    <p className="text-2xl md:text-3xl font-bold text-slate-900">
                                        🎉 Congratulations! You are successfully
                                        registered in our system. Your documents
                                        have been verified.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            /* If Step 1 is in progress, show document upload UI */
                            <div className="space-y-6">
                                <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-4 md:p-6">
                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6">
                                        📌 Registration Documents
                                    </h3>

                                    {/* Helper function to get document by type */}
                                    {(() => {
                                        const getDocumentByType = (type) => {
                                            return (
                                                student.documents || []
                                            ).find(
                                                (doc) =>
                                                    doc.document_type === type,
                                            );
                                        };

                                        const handleDocumentUpload = (
                                            type,
                                            file,
                                        ) => {
                                            if (!file) return;

                                            const formData = new FormData();
                                            formData.append("document", file);
                                            formData.append(
                                                "document_type",
                                                type,
                                            );

                                            router.post(
                                                getRoute(
                                                    "documents.store",
                                                    student.id,
                                                ),
                                                formData,
                                                {
                                                    preserveScroll: true,
                                                    forceFormData: true,
                                                },
                                            );
                                        };

                                        return (
                                            <div className="space-y-6">
                                                {/* NIC Front Upload */}
                                                <div className="border-t border-slate-300 pt-6 first:border-t-0 first:pt-0">
                                                    <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                                        📄 NIC Front
                                                    </h4>
                                                    {(() => {
                                                        const doc =
                                                            getDocumentByType(
                                                                "NIC_Front",
                                                            );
                                                        return doc &&
                                                            doc.file_path ? (
                                                            <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                                    <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="font-bold text-slate-900">
                                                                            NIC
                                                                            Front
                                                                            Uploaded
                                                                        </p>
                                                                        <p
                                                                            className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none"
                                                                            title={
                                                                                doc.file_name
                                                                            }
                                                                        >
                                                                            {doc
                                                                                .file_name
                                                                                .length >
                                                                            40
                                                                                ? doc.file_name.substring(
                                                                                      0,
                                                                                      40,
                                                                                  ) +
                                                                                  "..."
                                                                                : doc.file_name}
                                                                        </p>
                                                                    </div>
                                                                    <span
                                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                                            student.nic_verified
                                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                                : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                                        }`}
                                                                    >
                                                                        {student.nic_verified
                                                                            ? "✅ Verified"
                                                                            : "🕒 Pending Approval"}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <a
                                                                        href={getRoute(
                                                                            "documents.view",
                                                                            doc.id,
                                                                        )}
                                                                        target="_blank"
                                                                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                                        title="View"
                                                                    >
                                                                        <Eye className="w-4 h-4" />
                                                                    </a>
                                                                    <button
                                                                        onClick={() =>
                                                                            router.delete(
                                                                                getRoute(
                                                                                    "documents.destroy",
                                                                                    doc.id,
                                                                                ),
                                                                                {
                                                                                    preserveScroll: true,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                                        title="Delete"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                                                    <div className="text-center">
                                                                        <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                                        <span className="text-sm font-bold text-slate-700">
                                                                            Click
                                                                            to
                                                                            upload
                                                                            NIC
                                                                            Front
                                                                        </span>
                                                                    </div>
                                                                    <input
                                                                        type="file"
                                                                        accept="image/jpeg,image/jpg,image/png"
                                                                        onChange={(
                                                                            e,
                                                                        ) => {
                                                                            if (
                                                                                e
                                                                                    .target
                                                                                    .files[0]
                                                                            ) {
                                                                                handleDocumentUpload(
                                                                                    "NIC_Front",
                                                                                    e
                                                                                        .target
                                                                                        .files[0],
                                                                                );
                                                                            }
                                                                        }}
                                                                        className="hidden"
                                                                    />
                                                                </label>
                                                            </div>
                                                        );
                                                    })()}
                                                </div>

                                                {/* NIC Back Upload */}
                                                <div className="border-t border-slate-300 pt-6">
                                                    <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                                        📄 NIC Back
                                                    </h4>
                                                    {(() => {
                                                        const doc =
                                                            getDocumentByType(
                                                                "NIC_Back",
                                                            );
                                                        return doc &&
                                                            doc.file_path ? (
                                                            <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                                    <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="font-bold text-slate-900">
                                                                            NIC
                                                                            Back
                                                                            Uploaded
                                                                        </p>
                                                                        <p
                                                                            className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none"
                                                                            title={
                                                                                doc.file_name
                                                                            }
                                                                        >
                                                                            {doc
                                                                                .file_name
                                                                                .length >
                                                                            40
                                                                                ? doc.file_name.substring(
                                                                                      0,
                                                                                      40,
                                                                                  ) +
                                                                                  "..."
                                                                                : doc.file_name}
                                                                        </p>
                                                                    </div>
                                                                    <span
                                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                                            student.nic_verified
                                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                                : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                                        }`}
                                                                    >
                                                                        {student.nic_verified
                                                                            ? "✅ Verified"
                                                                            : "🕒 Pending Approval"}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <a
                                                                        href={getRoute(
                                                                            "documents.view",
                                                                            doc.id,
                                                                        )}
                                                                        target="_blank"
                                                                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                                        title="View"
                                                                    >
                                                                        <Eye className="w-4 h-4" />
                                                                    </a>
                                                                    <button
                                                                        onClick={() =>
                                                                            router.delete(
                                                                                getRoute(
                                                                                    "documents.destroy",
                                                                                    doc.id,
                                                                                ),
                                                                                {
                                                                                    preserveScroll: true,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                                        title="Delete"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                                                    <div className="text-center">
                                                                        <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                                        <span className="text-sm font-bold text-slate-700">
                                                                            Click
                                                                            to
                                                                            upload
                                                                            NIC
                                                                            Back
                                                                        </span>
                                                                    </div>
                                                                    <input
                                                                        type="file"
                                                                        accept="image/jpeg,image/jpg,image/png"
                                                                        onChange={(
                                                                            e,
                                                                        ) => {
                                                                            if (
                                                                                e
                                                                                    .target
                                                                                    .files[0]
                                                                            ) {
                                                                                handleDocumentUpload(
                                                                                    "NIC_Back",
                                                                                    e
                                                                                        .target
                                                                                        .files[0],
                                                                                );
                                                                            }
                                                                        }}
                                                                        className="hidden"
                                                                    />
                                                                </label>
                                                            </div>
                                                        );
                                                    })()}
                                                </div>

                                                {/* Medical Report Upload */}
                                                <div className="border-t border-slate-300 pt-6">
                                                    <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                                        🏥 Medical Report
                                                    </h4>
                                                    {(() => {
                                                        const doc =
                                                            getDocumentByType(
                                                                "Medical",
                                                            );
                                                        return doc &&
                                                            doc.file_path ? (
                                                            <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                                    <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="font-bold text-slate-900">
                                                                            Medical
                                                                            Report
                                                                            Uploaded
                                                                        </p>
                                                                        <p
                                                                            className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none"
                                                                            title={
                                                                                doc.file_name
                                                                            }
                                                                        >
                                                                            {doc
                                                                                .file_name
                                                                                .length >
                                                                            40
                                                                                ? doc.file_name.substring(
                                                                                      0,
                                                                                      40,
                                                                                  ) +
                                                                                  "..."
                                                                                : doc.file_name}
                                                                        </p>
                                                                    </div>
                                                                    <span
                                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                                            student.medical_verified
                                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                                : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                                        }`}
                                                                    >
                                                                        {student.medical_verified
                                                                            ? "✅ Verified"
                                                                            : "🕒 Pending Approval"}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <a
                                                                        href={getRoute(
                                                                            "documents.view",
                                                                            doc.id,
                                                                        )}
                                                                        target="_blank"
                                                                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                                        title="View"
                                                                    >
                                                                        <Eye className="w-4 h-4" />
                                                                    </a>
                                                                    <button
                                                                        onClick={() =>
                                                                            router.delete(
                                                                                getRoute(
                                                                                    "documents.destroy",
                                                                                    doc.id,
                                                                                ),
                                                                                {
                                                                                    preserveScroll: true,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                                        title="Delete"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                                                    <div className="text-center">
                                                                        <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                                        <span className="text-sm font-bold text-slate-700">
                                                                            Click
                                                                            to
                                                                            upload
                                                                            Medical
                                                                            Report
                                                                        </span>
                                                                    </div>
                                                                    <input
                                                                        type="file"
                                                                        accept="image/jpeg,image/jpg,image/png"
                                                                        onChange={(
                                                                            e,
                                                                        ) => {
                                                                            if (
                                                                                e
                                                                                    .target
                                                                                    .files[0]
                                                                            ) {
                                                                                handleDocumentUpload(
                                                                                    "Medical",
                                                                                    e
                                                                                        .target
                                                                                        .files[0],
                                                                                );
                                                                            }
                                                                        }}
                                                                        className="hidden"
                                                                    />
                                                                </label>
                                                            </div>
                                                        );
                                                    })()}
                                                </div>

                                                {/* Application Form Upload */}
                                                <div className="border-t border-slate-300 pt-6">
                                                    <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                                        📋 Application Form
                                                    </h4>
                                                    {(() => {
                                                        const doc =
                                                            getDocumentByType(
                                                                "Application",
                                                            );
                                                        return doc &&
                                                            doc.file_path ? (
                                                            <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                                    <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="font-bold text-slate-900">
                                                                            Application
                                                                            Form
                                                                            Uploaded
                                                                        </p>
                                                                        <p
                                                                            className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none"
                                                                            title={
                                                                                doc.file_name
                                                                            }
                                                                        >
                                                                            {doc
                                                                                .file_name
                                                                                .length >
                                                                            40
                                                                                ? doc.file_name.substring(
                                                                                      0,
                                                                                      40,
                                                                                  ) +
                                                                                  "..."
                                                                                : doc.file_name}
                                                                        </p>
                                                                    </div>
                                                                    <span
                                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                                            student.application_verified
                                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                                : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                                        }`}
                                                                    >
                                                                        {student.application_verified
                                                                            ? "✅ Verified"
                                                                            : "🕒 Pending Approval"}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center space-x-2">
                                                                    <a
                                                                        href={getRoute(
                                                                            "documents.view",
                                                                            doc.id,
                                                                        )}
                                                                        target="_blank"
                                                                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                                        title="View"
                                                                    >
                                                                        <Eye className="w-4 h-4" />
                                                                    </a>
                                                                    <button
                                                                        onClick={() =>
                                                                            router.delete(
                                                                                getRoute(
                                                                                    "documents.destroy",
                                                                                    doc.id,
                                                                                ),
                                                                                {
                                                                                    preserveScroll: true,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                                        title="Delete"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div>
                                                                <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                                                    <div className="text-center">
                                                                        <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                                        <span className="text-sm font-bold text-slate-700">
                                                                            Click
                                                                            to
                                                                            upload
                                                                            Application
                                                                            Form
                                                                        </span>
                                                                    </div>
                                                                    <input
                                                                        type="file"
                                                                        accept="image/jpeg,image/jpg,image/png"
                                                                        onChange={(
                                                                            e,
                                                                        ) => {
                                                                            if (
                                                                                e
                                                                                    .target
                                                                                    .files[0]
                                                                            ) {
                                                                                handleDocumentUpload(
                                                                                    "Application",
                                                                                    e
                                                                                        .target
                                                                                        .files[0],
                                                                                );
                                                                            }
                                                                        }}
                                                                        className="hidden"
                                                                    />
                                                                </label>
                                                            </div>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Written Exam Tab Content - STUDENT VIEW */}
                {activeTab === "written_exam" && (
                    <div className="space-y-6">
                        {/* If Exam is Passed: Show Congratulations Only */}
                        {student.exam_status === "Passed" ? (
                            <div className="rounded-2xl bg-green-50 border-2 border-green-300 shadow-sm p-6 md:p-12 text-center">
                                <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto mb-4" />
                                <p className="text-2xl md:text-3xl font-bold text-slate-900">
                                    🎉 Congratulations! You passed the Written
                                    Exam.
                                </p>
                            </div>
                        ) : (
                            /* If Exam NOT Passed: Show conditional UI */
                            <>
                                {/* Waiting Message - If no exam date */}
                                {!student.exam_scheduled_date && (
                                    <div className="rounded-2xl bg-yellow-50 border-2 border-yellow-300 shadow-sm p-6">
                                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 text-center">
                                            🕒 Waiting for admin to schedule
                                            your exam time.
                                        </p>
                                    </div>
                                )}

                                {/* Exam Date Countdown - If date is set */}
                                {student.exam_scheduled_date && (
                                    <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-6">
                                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4">
                                            📝 Written Exam Date
                                        </h3>
                                        <div className="flex items-center justify-between mb-4">
                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                {formatDate(
                                                    student.exam_scheduled_date,
                                                )}
                                            </p>
                                            {(() => {
                                                const examDate = new Date(
                                                    student.exam_scheduled_date,
                                                );
                                                const now = new Date();
                                                const diff = examDate - now;
                                                const days = Math.floor(
                                                    diff /
                                                        (1000 * 60 * 60 * 24),
                                                );
                                                const hours = Math.floor(
                                                    (diff %
                                                        (1000 * 60 * 60 * 24)) /
                                                        (1000 * 60 * 60),
                                                );
                                                const minutes = Math.floor(
                                                    (diff % (1000 * 60 * 60)) /
                                                        (1000 * 60),
                                                );

                                                if (diff < 0) {
                                                    return (
                                                        <div className="px-4 py-2 bg-red-50 border-2 border-red-300 rounded-lg">
                                                            <p className="text-base font-bold text-red-700">
                                                                ⏰ Past Due
                                                            </p>
                                                        </div>
                                                    );
                                                }

                                                return (
                                                    <div className="grid grid-cols-3 gap-2 md:gap-4">
                                                        <div className="bg-white border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                            <p className="text-xl md:text-2xl font-bold text-indigo-700">
                                                                {days}
                                                            </p>
                                                            <p className="text-xs font-bold text-slate-900 mt-1">
                                                                Days
                                                            </p>
                                                        </div>
                                                        <div className="bg-white border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                            <p className="text-xl md:text-2xl font-bold text-indigo-700">
                                                                {hours}
                                                            </p>
                                                            <p className="text-xs font-bold text-slate-900 mt-1">
                                                                Hours
                                                            </p>
                                                        </div>
                                                        <div className="bg-white border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                            <p className="text-xl md:text-2xl font-bold text-indigo-700">
                                                                {minutes}
                                                            </p>
                                                            <p className="text-xs font-bold text-slate-900 mt-1">
                                                                Minutes
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                )}

                                {/* Theory Lessons Checklist - Always show if exam is not passed */}
                                {examTasks && examTasks.length > 0 && (
                                    <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-6">
                                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                                            <BookOpen className="w-6 h-6 text-indigo-600" />
                                            <span>
                                                📚 Theory Lessons & Exam
                                                Preparation
                                            </span>
                                        </h3>
                                        <div className="space-y-3">
                                            {examTasks.map((task) => {
                                                const isCompleted =
                                                    task.is_completed || false;
                                                const completedBy =
                                                    task.completed_by;

                                                return (
                                                    <div
                                                        key={task.id}
                                                        className={`p-4 rounded-lg border-2 transition-all ${
                                                            isCompleted
                                                                ? "bg-green-50/80 border-green-400"
                                                                : "bg-white/50 border-slate-300"
                                                        }`}
                                                    >
                                                        <div className="flex items-start space-x-3">
                                                            <div
                                                                className={`mt-0.5 flex-shrink-0 ${isCompleted ? "text-green-600" : "text-slate-400"}`}
                                                            >
                                                                {isCompleted ? (
                                                                    <CheckCircle2 className="w-6 h-6" />
                                                                ) : (
                                                                    <div className="w-6 h-6 rounded-full border-2 border-slate-400 flex items-center justify-center">
                                                                        <span className="text-slate-400 text-xs">
                                                                            ⭕
                                                                        </span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <h4
                                                                    className={`text-base md:text-lg font-bold text-slate-900 ${
                                                                        isCompleted
                                                                            ? "text-green-900"
                                                                            : ""
                                                                    }`}
                                                                >
                                                                    {
                                                                        task.task_name
                                                                    }
                                                                </h4>
                                                                {task.description && (
                                                                    <p className="text-xs md:text-sm font-medium text-slate-700 mt-1">
                                                                        {
                                                                            task.description
                                                                        }
                                                                    </p>
                                                                )}
                                                                {isCompleted ? (
                                                                    <div className="mt-2">
                                                                        <p className="text-xs font-bold text-slate-900">
                                                                            Done
                                                                            ✅
                                                                            (Completed
                                                                            by:{" "}
                                                                            {completedBy?.role ===
                                                                            "instructor"
                                                                                ? `Instructor ${completedBy.name || "Instructor"}`
                                                                                : completedBy?.name ||
                                                                                  "User"}
                                                                            {task.completed_at &&
                                                                                ` on ${new Date(task.completed_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}
                                                                        </p>
                                                                    </div>
                                                                ) : (
                                                                    <p className="text-xs font-semibold text-slate-900 mt-2">
                                                                        ⭕ Yet
                                                                        to be
                                                                        covered
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {/* Trial Tab Content - STUDENT VIEW */}
                {activeTab === "trial" && (
                    <div className="space-y-6">
                        {/* If Exam NOT Passed: Lock this step */}
                        {student.exam_status !== "Passed" ? (
                            <div className="rounded-2xl bg-slate-50 border-2 border-slate-300 shadow-sm p-6 md:p-12 text-center">
                                <Lock className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                <p className="text-lg md:text-xl font-bold text-slate-900">
                                    This step is locked. Please complete the
                                    Written Exam first.
                                </p>
                            </div>
                        ) : (
                            /* If Exam IS Passed: Show conditional UI */
                            <>
                                {/* If Trial is Passed: Show Congratulations Only */}
                                {(() => {
                                    // Check if all categories are passed
                                    const allCategoriesPassed =
                                        student.license_categories?.every(
                                            (cat) =>
                                                cat.pivot?.status === "pass",
                                        ) || false;

                                    return allCategoriesPassed ? (
                                        <div className="rounded-2xl bg-green-50 border-2 border-green-300 shadow-sm p-6 md:p-12 text-center">
                                            <CheckCircle2 className="w-20 h-20 text-green-600 mx-auto mb-4" />
                                            <p className="text-2xl md:text-3xl font-bold text-slate-900">
                                                🎉 Congratulations! You passed
                                                the Practical Trial.
                                            </p>
                                        </div>
                                    ) : (
                                        /* If Trial NOT Passed: Show conditional UI */
                                        <>
                                            {/* Waiting Message - If no trial date */}
                                            {!student.trial_date && (
                                                <div className="rounded-2xl bg-yellow-50 border-2 border-yellow-300 shadow-sm p-6">
                                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 text-center">
                                                        🕒 Waiting for
                                                        scheduling your trial
                                                        date.
                                                    </p>
                                                </div>
                                            )}

                                            {/* Trial Date Countdown - If date is set */}
                                            {student.trial_date && (
                                                <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-6">
                                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4">
                                                        🚗 Trial Date
                                                    </h3>
                                                    <div className="flex items-center justify-between mb-4">
                                                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                            {formatDate(
                                                                student.trial_date,
                                                            )}
                                                        </p>
                                                        {(() => {
                                                            const trialDate =
                                                                new Date(
                                                                    student.trial_date,
                                                                );
                                                            const now =
                                                                new Date();
                                                            const diff =
                                                                trialDate - now;
                                                            const days =
                                                                Math.floor(
                                                                    diff /
                                                                        (1000 *
                                                                            60 *
                                                                            60 *
                                                                            24),
                                                                );
                                                            const hours =
                                                                Math.floor(
                                                                    (diff %
                                                                        (1000 *
                                                                            60 *
                                                                            60 *
                                                                            24)) /
                                                                        (1000 *
                                                                            60 *
                                                                            60),
                                                                );
                                                            const minutes =
                                                                Math.floor(
                                                                    (diff %
                                                                        (1000 *
                                                                            60 *
                                                                            60)) /
                                                                        (1000 *
                                                                            60),
                                                                );

                                                            if (diff < 0) {
                                                                return (
                                                                    <div className="px-4 py-2 bg-red-50 border-2 border-red-300 rounded-lg">
                                                                        <p className="text-base font-bold text-red-700">
                                                                            ⏰
                                                                            Past
                                                                            Due
                                                                        </p>
                                                                    </div>
                                                                );
                                                            }

                                                            return (
                                                                <div className="grid grid-cols-3 gap-2 md:gap-4">
                                                                    <div className="bg-white border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                                        <p className="text-xl md:text-2xl font-bold text-indigo-700">
                                                                            {
                                                                                days
                                                                            }
                                                                        </p>
                                                                        <p className="text-xs font-bold text-slate-900 mt-1">
                                                                            Days
                                                                        </p>
                                                                    </div>
                                                                    <div className="bg-white border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                                        <p className="text-xl md:text-2xl font-bold text-indigo-700">
                                                                            {
                                                                                hours
                                                                            }
                                                                        </p>
                                                                        <p className="text-xs font-bold text-slate-900 mt-1">
                                                                            Hours
                                                                        </p>
                                                                    </div>
                                                                    <div className="bg-white border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                                        <p className="text-xl md:text-2xl font-bold text-indigo-700">
                                                                            {
                                                                                minutes
                                                                            }
                                                                        </p>
                                                                        <p className="text-xs font-bold text-slate-900 mt-1">
                                                                            Minutes
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })()}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Practical Training Tasks - Category Tabbed Interface */}
                                            {categoriesWithTasks &&
                                                categoriesWithTasks.length >
                                                    0 && (
                                                    <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-4 md:p-6">
                                                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4 flex items-center space-x-2">
                                                            <ClipboardList className="w-6 h-6 text-indigo-600" />
                                                            <span>
                                                                Practical
                                                                Training Tasks
                                                            </span>
                                                        </h3>

                                                        {/* Category Tabs Navigation */}
                                                        <div className="border-b border-slate-300 mb-4">
                                                            <nav className="flex flex-wrap gap-2">
                                                                {categoriesWithTasks.map(
                                                                    (
                                                                        category,
                                                                    ) => {
                                                                        const completedTasks =
                                                                            category.tasks.filter(
                                                                                (
                                                                                    t,
                                                                                ) =>
                                                                                    t.is_completed ===
                                                                                    true,
                                                                            ).length;
                                                                        const totalTasks =
                                                                            category
                                                                                .tasks
                                                                                .length;
                                                                        const isActive =
                                                                            activeCategoryTab ===
                                                                            category.id;

                                                                        return (
                                                                            <button
                                                                                key={
                                                                                    category.id
                                                                                }
                                                                                onClick={() =>
                                                                                    setActiveCategoryTab(
                                                                                        category.id,
                                                                                    )
                                                                                }
                                                                                className={`px-4 py-2 rounded-t-lg font-bold text-sm transition-all ${
                                                                                    isActive
                                                                                        ? "bg-indigo-100/80 border-2 border-b-0 border-indigo-400 text-slate-900"
                                                                                        : "bg-white border-2 border-transparent text-slate-600 hover:bg-white/60 hover:text-slate-900"
                                                                                }`}
                                                                            >
                                                                                <span className="text-slate-900 font-bold">
                                                                                    Category{" "}
                                                                                    {
                                                                                        category.letter
                                                                                    }
                                                                                </span>
                                                                                <span
                                                                                    className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${
                                                                                        isActive
                                                                                            ? "bg-indigo-200 text-indigo-900"
                                                                                            : "bg-slate-200 text-slate-700"
                                                                                    }`}
                                                                                >
                                                                                    (
                                                                                    {
                                                                                        completedTasks
                                                                                    }{" "}
                                                                                    /{" "}
                                                                                    {
                                                                                        totalTasks
                                                                                    }

                                                                                    )
                                                                                </span>
                                                                            </button>
                                                                        );
                                                                    },
                                                                )}
                                                            </nav>
                                                        </div>

                                                        {/* Active Category Content */}
                                                        {activeCategoryTab &&
                                                            (() => {
                                                                const activeCategory =
                                                                    categoriesWithTasks.find(
                                                                        (cat) =>
                                                                            cat.id ===
                                                                            activeCategoryTab,
                                                                    );
                                                                if (
                                                                    !activeCategory
                                                                )
                                                                    return null;

                                                                const completedTasks =
                                                                    activeCategory.tasks.filter(
                                                                        (t) =>
                                                                            t.is_completed ===
                                                                            true,
                                                                    ).length;
                                                                const totalTasks =
                                                                    activeCategory
                                                                        .tasks
                                                                        .length;
                                                                const allTasksCompleted =
                                                                    completedTasks ===
                                                                        totalTasks &&
                                                                    totalTasks >
                                                                        0;

                                                                return (
                                                                    <div className="space-y-4">
                                                                        {/* Progress Summary */}
                                                                        <div className="rounded-lg bg-indigo-50/80 border-2 border-indigo-300 p-4">
                                                                            <p className="text-base font-bold text-slate-900">
                                                                                Progress:{" "}
                                                                                <span className="text-indigo-700">
                                                                                    {
                                                                                        completedTasks
                                                                                    }{" "}
                                                                                    /{" "}
                                                                                    {
                                                                                        totalTasks
                                                                                    }{" "}
                                                                                    Tasks
                                                                                    Completed
                                                                                </span>
                                                                            </p>
                                                                        </div>

                                                                        {/* Global Lock Reminder */}
                                                                        {!allTasksCompleted && (
                                                                            <div className="rounded-lg bg-yellow-50/80 border-2 border-yellow-300 p-3">
                                                                                <p className="text-sm font-bold text-slate-900">
                                                                                    ⚠️
                                                                                    You
                                                                                    can
                                                                                    only
                                                                                    move
                                                                                    to
                                                                                    the
                                                                                    final
                                                                                    "License
                                                                                    Issued"
                                                                                    stage
                                                                                    once
                                                                                    EVERY
                                                                                    task
                                                                                    in
                                                                                    EVERY
                                                                                    category
                                                                                    is
                                                                                    marked
                                                                                    as
                                                                                    "Done".
                                                                                </p>
                                                                            </div>
                                                                        )}

                                                                        {/* Task List for Active Category */}
                                                                        <div className="space-y-3">
                                                                            {activeCategory.tasks.map(
                                                                                (
                                                                                    task,
                                                                                    index,
                                                                                ) => {
                                                                                    const isCompleted =
                                                                                        task.is_completed ===
                                                                                        true;
                                                                                    const completedBy =
                                                                                        task.completed_by;

                                                                                    return (
                                                                                        <div
                                                                                            key={
                                                                                                task.id
                                                                                            }
                                                                                            className={`border-2 rounded-xl p-4 shadow-sm transition-all ${
                                                                                                isCompleted
                                                                                                    ? "bg-green-50/80 border-green-400"
                                                                                                    : "bg-white/50 border-slate-300"
                                                                                            }`}
                                                                                        >
                                                                                            <div className="flex items-start space-x-3">
                                                                                                {isCompleted ? (
                                                                                                    <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                                                                                                ) : (
                                                                                                    <div className="w-6 h-6 rounded-full border-2 border-slate-400 flex-shrink-0 mt-0.5 flex items-center justify-center">
                                                                                                        <span className="text-slate-400 text-xs">
                                                                                                            ⭕
                                                                                                        </span>
                                                                                                    </div>
                                                                                                )}

                                                                                                <div className="flex-1">
                                                                                                    <div className="flex items-center space-x-2 mb-1">
                                                                                                        <span className="text-xs font-bold text-slate-600">
                                                                                                            Task{" "}
                                                                                                            {index +
                                                                                                                1}
                                                                                                        </span>
                                                                                                        <h5
                                                                                                            className={`text-base md:text-lg font-bold text-slate-900 ${
                                                                                                                isCompleted
                                                                                                                    ? "text-green-900"
                                                                                                                    : ""
                                                                                                            }`}
                                                                                                        >
                                                                                                            {
                                                                                                                task.task_name
                                                                                                            }
                                                                                                        </h5>
                                                                                                    </div>

                                                                                                    {task.description && (
                                                                                                        <p className="text-sm text-slate-700 mb-2 ml-8">
                                                                                                            {
                                                                                                                task.description
                                                                                                            }
                                                                                                        </p>
                                                                                                    )}

                                                                                                    {isCompleted ? (
                                                                                                        <div className="mt-2 ml-8 p-3 bg-white/60 rounded-lg border border-green-200">
                                                                                                            <p className="text-xs font-bold text-green-700 mb-1">
                                                                                                                ✅
                                                                                                                Done
                                                                                                            </p>
                                                                                                            {task.completed_at && (
                                                                                                                <p className="text-xs font-semibold text-slate-900">
                                                                                                                    Completed
                                                                                                                    on{" "}
                                                                                                                    <span className="font-bold">
                                                                                                                        {new Date(
                                                                                                                            task.completed_at,
                                                                                                                        ).toLocaleDateString(
                                                                                                                            "en-US",
                                                                                                                            {
                                                                                                                                year: "numeric",
                                                                                                                                month: "long",
                                                                                                                                day: "numeric",
                                                                                                                            },
                                                                                                                        )}
                                                                                                                    </span>
                                                                                                                </p>
                                                                                                            )}
                                                                                                            {completedBy && (
                                                                                                                <p className="text-xs font-semibold text-slate-900 mt-1">
                                                                                                                    Verified
                                                                                                                    by:
                                                                                                                    Instructor{" "}
                                                                                                                    <span className="font-bold">
                                                                                                                        {completedBy.name ||
                                                                                                                            "Instructor"}
                                                                                                                    </span>
                                                                                                                </p>
                                                                                                            )}
                                                                                                            {task.instructor_notes && (
                                                                                                                <p className="text-xs text-slate-700 mt-1 italic">
                                                                                                                    Notes:{" "}
                                                                                                                    {
                                                                                                                        task.instructor_notes
                                                                                                                    }
                                                                                                                </p>
                                                                                                            )}
                                                                                                        </div>
                                                                                                    ) : (
                                                                                                        <div className="mt-2 ml-8">
                                                                                                            <p className="text-xs font-semibold text-slate-600">
                                                                                                                ⭕
                                                                                                                Pending
                                                                                                            </p>
                                                                                                        </div>
                                                                                                    )}
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    );
                                                                                },
                                                                            )}
                                                                        </div>

                                                                        {/* All Tasks Completed Message for This Category */}
                                                                        {allTasksCompleted && (
                                                                            <div className="mt-4 text-center py-4 bg-green-100/80 border-2 border-green-400 rounded-xl">
                                                                                <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-2" />
                                                                                <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-1">
                                                                                    🎉
                                                                                    All
                                                                                    tasks
                                                                                    completed
                                                                                    for
                                                                                    Category{" "}
                                                                                    {
                                                                                        activeCategory.letter
                                                                                    }

                                                                                    !
                                                                                </p>
                                                                                <p className="text-sm font-semibold text-slate-700">
                                                                                    {categoriesWithTasks.filter(
                                                                                        (
                                                                                            cat,
                                                                                        ) =>
                                                                                            cat.tasks.filter(
                                                                                                (
                                                                                                    t,
                                                                                                ) =>
                                                                                                    t.is_completed ===
                                                                                                    true,
                                                                                            )
                                                                                                .length ===
                                                                                            cat
                                                                                                .tasks
                                                                                                .length,
                                                                                    )
                                                                                        .length ===
                                                                                    categoriesWithTasks.length
                                                                                        ? "All categories are complete! You can proceed to the final stage."
                                                                                        : "Complete all categories to proceed to the final stage."}
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })()}
                                                    </div>
                                                )}
                                        </>
                                    );
                                })()}
                            </>
                        )}
                    </div>
                )}

                {/* License Issued Tab Content */}
                {activeTab === "license_issued" && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 md:p-12 text-center">
                        {!student.license_pickup_date ? (
                            <div className="space-y-4">
                                <p className="text-xl md:text-2xl font-bold text-slate-900 mb-2">
                                    🎉 Congratulations! You have finished your
                                    tasks. Waiting for your license issue.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4 md:space-y-6">
                                <p className="text-xl md:text-2xl font-bold text-slate-900 mb-4">
                                    ✅ Your license is ready! Please come and
                                    pick it up on{" "}
                                    {formatDate(student.license_pickup_date)}.
                                </p>

                                {/* Pick-up Date in Green Glass Box with Countdown */}
                                <div className="mt-4 md:mt-6 rounded-2xl bg-green-50/80 backdrop-blur-xl border-2 border-green-300 shadow-sm p-4 md:p-6 text-center max-w-3xl mx-auto">
                                    <div className="mb-4">
                                        <p className="text-sm font-bold text-slate-900 mb-2">
                                            📅 Pick-up Date
                                        </p>
                                        <p className="text-xl md:text-2xl font-bold text-green-700 mb-4">
                                            {formatDate(
                                                student.license_pickup_date,
                                            )}
                                        </p>
                                    </div>

                                    {/* Countdown Timer */}
                                    <div>
                                        <h3 className="text-base md:text-lg font-bold text-slate-900 mb-3">
                                            ⏰ Countdown
                                        </h3>
                                        {(() => {
                                            const pickupDate = new Date(
                                                student.license_pickup_date,
                                            );
                                            const now = new Date();
                                            const diff = pickupDate - now;
                                            const days = Math.floor(
                                                diff / (1000 * 60 * 60 * 24),
                                            );
                                            const hours = Math.floor(
                                                (diff % (1000 * 60 * 60 * 24)) /
                                                    (1000 * 60 * 60),
                                            );
                                            const minutes = Math.floor(
                                                (diff % (1000 * 60 * 60)) /
                                                    (1000 * 60),
                                            );

                                            if (diff < 0) {
                                                return (
                                                    <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                                                        <p className="text-xl md:text-2xl font-bold text-red-700 mb-2">
                                                            ⏰ Past Due
                                                        </p>
                                                        <p className="text-base md:text-lg font-bold text-slate-900">
                                                            Pick-up date has
                                                            passed
                                                        </p>
                                                    </div>
                                                );
                                            }

                                            return (
                                                <div className="grid grid-cols-3 gap-2 md:gap-4 max-w-xl mx-auto">
                                                    <div className="bg-white border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                        <p className="text-xl md:text-3xl font-bold text-green-700">
                                                            {days}
                                                        </p>
                                                        <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">
                                                            Days
                                                        </p>
                                                    </div>
                                                    <div className="bg-white border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                        <p className="text-xl md:text-3xl font-bold text-green-700">
                                                            {hours}
                                                        </p>
                                                        <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">
                                                            Hours
                                                        </p>
                                                    </div>
                                                    <div className="bg-white border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                        <p className="text-xl md:text-3xl font-bold text-green-700">
                                                            {minutes}
                                                        </p>
                                                        <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">
                                                            Minutes
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* License Info Cards */}
                        <div className="mt-6 md:mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                            <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                <Award className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                <h3 className="font-bold text-slate-900 mb-1">
                                    License Category
                                </h3>
                                <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-700">
                                    {student.license_category || "N/A"}
                                </p>
                            </div>
                            {student.license_issued_date && (
                                <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                    <Award className="w-8 h-8 text-green-600 mx-auto mb-2" />
                                    <h3 className="font-bold text-slate-900 mb-1">
                                        License Issued Date
                                    </h3>
                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-700">
                                        {formatDate(
                                            student.license_issued_date,
                                        )}
                                    </p>
                                </div>
                            )}
                            <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                                <h3 className="font-bold text-slate-900 mb-1">
                                    Status
                                </h3>
                                <p className="text-sm sm:text-base lg:text-lg font-bold text-green-700">
                                    Completed
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
