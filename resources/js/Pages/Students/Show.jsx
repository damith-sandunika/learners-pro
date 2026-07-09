/**
 * Student Show Page - Premium Profile Dashboard
 *
 * Displays comprehensive student profile with finance widget, progress roadmap, and transaction history.
 *
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import { useState, useEffect } from "react";
import PaymentModal from "@/Components/PaymentModal";
import ProgressStepper from "@/Components/ProgressStepper";
import DeleteConfirmationModal from "@/Components/DeleteConfirmationModal";
import {
    GraduationCap,
    DollarSign,
    Calendar,
    CheckCircle2,
    Clock,
    XCircle,
    FileText,
    Edit,
    ArrowLeft,
    Download,
    Upload,
    Eye,
    EyeOff,
    Trash2,
    FolderOpen,
    BookOpen,
    Star,
    User,
    Award,
    Car,
    ClipboardList,
    Lock,
    Key,
    Archive,
} from "lucide-react";

/**
 * Get profile picture URL or default icon
 */
const getProfilePictureUrl = (profilePicture) => {
    if (profilePicture) {
        return `/storage/${profilePicture}`;
    }
    return null;
};

export default function Show({ student }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isAdmin = user?.is_super_admin || user?.is_branch_manager || false;
    const isInstructor = user?.role === "instructor" || false;

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [activeTab, setActiveTab] = useState("registration");
    const { flash } = usePage().props;
    const [lastPaymentId, setLastPaymentId] = useState(null);

    // Automatic receipt redirection for new registrations and payments
    useEffect(() => {
        if (flash?.payment_id) {
            setLastPaymentId(flash.payment_id);
            // window.open(route('payments.receipt', flash.payment_id), '_blank');
        }
    }, [flash?.payment_id]);
    const [nicFrontFile, setNicFrontFile] = useState(null);
    const [nicBackFile, setNicBackFile] = useState(null);
    const [medicalReportFile, setMedicalReportFile] = useState(null);
    const [applicationFormFile, setApplicationFormFile] = useState(null);
    const [showCredentialsModal, setShowCredentialsModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showTrainingPeriodModal, setShowTrainingPeriodModal] =
        useState(false);
    const [showReceiptHistoryModal, setShowReceiptHistoryModal] =
        useState(false);

    // Get plain password from props (for admin viewing)
    const plainPassword = page?.props?.plainPassword || null;
    const categoryTasks = page?.props?.categoryTasks || [];
    const categoriesWithTasks = page?.props?.categoriesWithTasks || [];
    const examTasks = page?.props?.examTasks || [];

    // State for active category tab
    const [activeCategoryTab, setActiveCategoryTab] = useState(null);

    // Initialize active tab when categories load
    useEffect(() => {
        if (
            categoriesWithTasks &&
            categoriesWithTasks.length > 0 &&
            !activeCategoryTab
        ) {
            setActiveCategoryTab(categoriesWithTasks[0].id);
        }
    }, [categoriesWithTasks, activeCategoryTab]);

    // Get flash messages for generated credentials
    useEffect(() => {
        const flash = page?.props?.flash || {};
        if (flash.generated_password) {
            setShowCredentialsModal(true);
        }
    }, [page?.props?.flash?.generated_password]);

    // Logbook form state
    const {
        data: logbookData,
        setData: setLogbookData,
        post: postLogbook,
        processing: logbookProcessing,
        errors: logbookErrors,
        reset: resetLogbook,
    } = useForm({
        skills_covered: [],
        rating: 5,
        instructor_comments: "",
        date: new Date().toISOString().split("T")[0],
    });

    const { data, setData, patch, processing, errors } = useForm({
        medical_date: student.medical_date || "",
        written_exam_date: student.written_exam_date || "",
        trial_date: student.trial_date || "",
        exam_status: student.exam_status || "Pending",
        exam_scheduled_date: student.exam_scheduled_date || "",
        license_pickup_date: student.license_pickup_date || "",
        license_number: student.license_number || "",
    });

    // Training period form
    const {
        data: trainingPeriodData,
        setData: setTrainingPeriodData,
        patch: patchTrainingPeriod,
        processing: trainingPeriodProcessing,
        errors: trainingPeriodErrors,
    } = useForm({
        training_time_period: student.training_time_period || 0,
    });

    // Check if trial date can be set - use state to update immediately after save
    const [trainingPeriod, setTrainingPeriod] = useState(
        student.training_time_period || 0,
    );
    const canSetTrialDate = trainingPeriod && trainingPeriod > 0;

    // Update training period state when student prop changes
    useEffect(() => {
        if (student.training_time_period !== undefined) {
            setTrainingPeriod(student.training_time_period || 0);
        }
    }, [student.training_time_period]);

    // Get best quiz score from props
    const bestQuizScore = page?.props?.bestQuizScore || null;

    /**
     * Format currency in LKR
     */
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: "LKR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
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

    /**
     * Get progress steps for roadmap
     */
    const getProgressSteps = () => {
        const steps = [
            {
                id: "registered",
                label: "Registered",
                completed: true,
                date: student.admission_date,
                icon: CheckCircle2,
            },
            {
                id: "medical",
                label: "Medical Done",
                completed: !!student.medical_date,
                date: student.medical_date,
                icon: student.medical_date ? CheckCircle2 : Clock,
            },
            {
                id: "written_exam",
                label: "Written Exam",
                completed: !!student.written_exam_date,
                date: student.written_exam_date,
                icon: student.written_exam_date ? CheckCircle2 : Clock,
            },
            {
                id: "trial",
                label: "Trial",
                completed: !!student.trial_date,
                date: student.trial_date,
                icon: student.trial_date ? CheckCircle2 : Clock,
            },
            {
                id: "license",
                label: "License Issued",
                completed: student.exam_status === "Passed",
                date:
                    student.exam_status === "Passed"
                        ? student.trial_date
                        : null,
                icon: student.exam_status === "Passed" ? CheckCircle2 : Clock,
            },
        ];
        return steps;
    };

    /**
     * Handle exam tracking update
     */
    const handleExamUpdate = (e) => {
        e.preventDefault();
        patch(route("students.update", student.id), {
            preserveScroll: true,
        });
    };

    /**
     * Handle document delete
     */
    const handleDocumentDelete = (documentId) => {
        if (confirm("Are you sure you want to delete this document?")) {
            router.delete(route("documents.destroy", documentId), {
                preserveScroll: true,
            });
        }
    };

    /**
     * Format file size
     */
    const formatFileSize = (bytes) => {
        if (!bytes) return "-";
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
        return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    };

    /**
     * Get file icon based on extension
     */
    const getFileIcon = (fileName) => {
        const ext = fileName.split(".").pop()?.toLowerCase();
        if (ext === "pdf") return FileText;
        if (["jpg", "jpeg", "png", "gif"].includes(ext)) return FileText;
        return FileText;
    };

    const progressSteps = getProgressSteps();

    /**
     * Handle logbook form submission
     */
    const handleLogbookSubmit = (e) => {
        e.preventDefault();
        postLogbook(route("logbooks.store", student.id), {
            preserveScroll: true,
            onSuccess: () => {
                resetLogbook();
            },
        });
    };

    /**
     * Toggle skill in logbook form
     */
    const toggleSkill = (skill) => {
        const currentSkills = logbookData.skills_covered || [];
        if (currentSkills.includes(skill)) {
            setLogbookData(
                "skills_covered",
                currentSkills.filter((s) => s !== skill),
            );
        } else {
            setLogbookData("skills_covered", [...currentSkills, skill]);
        }
    };

    /**
     * Available skills for logbook
     */
    const availableSkills = [
        "Reversing",
        "Parking (Parallel)",
        "Parking (Perpendicular)",
        "Hill Start",
        "Three-Point Turn",
        "Lane Changing",
        "Traffic Signs Recognition",
        "Right of Way",
        "Emergency Stop",
        "U-Turn",
        "Roundabouts",
        "Highway Driving",
    ];

    /**
     * Render star rating
     */
    const renderStars = (
        rating,
        interactive = false,
        onRatingChange = null,
    ) => {
        return (
            <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type={interactive ? "button" : "button"}
                        onClick={() =>
                            interactive &&
                            onRatingChange &&
                            onRatingChange(star)
                        }
                        disabled={!interactive}
                        className={`${interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"}`}
                    >
                        <Star
                            className={`w-5 h-5 ${
                                star <= rating
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "fill-slate-200 text-slate-300"
                            }`}
                        />
                    </button>
                ))}
            </div>
        );
    };

    // 4-Step Progress Tabs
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

    // Get current step from student or default to registration
    const currentStep = student?.current_step || "registration";

    // Set initial tab to current step on mount if tab is invalid
    useEffect(() => {
        if (!activeTab || !progressTabs.find((t) => t.id === activeTab)) {
            setActiveTab(currentStep);
        }
    }, [currentStep, activeTab]);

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

    // Check if student can proceed to next step (for admin)
    const canProceedToStep = (nextStep) => {
        if (!isAdmin) return false;

        const stepOrder = [
            "registration",
            "written_exam",
            "trial",
            "license_issued",
        ];
        const currentIndex = stepOrder.indexOf(currentStep);
        const nextIndex = stepOrder.indexOf(nextStep);

        if (nextIndex !== currentIndex + 1) return false;

        // Step-specific requirements
        switch (currentStep) {
            case "registration":
                return student.nic_verified && student.medical_verified;
            case "written_exam":
                return student.exam_status === "Passed";
            case "trial":
                const totalTasks = student.tasks?.length || 0;
                const completedTasks =
                    student.tasks?.filter((t) => t.is_completed).length || 0;
                return totalTasks > 0 && totalTasks === completedTasks;
            default:
                return false;
        }
    };

    // Handle step progression (Admin only)
    const handleStepProgression = (nextStep) => {
        if (!isAdmin) return;

        if (!canProceedToStep(nextStep)) {
            alert(
                "Cannot proceed to this step. Please complete the previous step requirements.",
            );
            return;
        }

        if (confirm(`Move student to "${nextStep}" step?`)) {
            router.patch(
                route("students.update", student.id),
                {
                    current_step: nextStep,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setActiveTab(nextStep);
                    },
                },
            );
        }
    };

    // Helper function to get document by type
    const getDocumentByType = (type) => {
        return (student.documents || []).find(
            (doc) => doc.document_type === type,
        );
    };

    // Handle document upload using DocumentController
    const handleDocumentUpload = (type, file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append("document", file);
        formData.append("document_type", type);

        router.post(route("documents.store", student.id), formData, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                if (type === "NIC_Front") setNicFrontFile(null);
                else if (type === "NIC_Back") setNicBackFile(null);
                else if (type === "Medical") setMedicalReportFile(null);
                else if (type === "Application") setApplicationFormFile(null);
            },
        });
    };

    // Handle document verification (keep using student verification fields for backward compatibility)
    const handleDocumentVerification = (type, verified) => {
        const fieldMap = {
            NIC_Front: "nic_front_verified",
            NIC_Back: "nic_back_verified",
            Medical: "medical_report_verified",
            Application: "application_form_verified",
            Profile_Picture: "profile_picture_verified",
        };
        router.patch(
            route("students.update", student.id),
            {
                [fieldMap[type]]: verified,
            },
            {
                preserveScroll: true,
            },
        );
    };

    // Handle task creation
    // Get category tasks and map them to student tasks for display
    const getDisplayTasks = () => {
        if (categoryTasks && categoryTasks.length > 0) {
            // Use category tasks and check if student has completed them
            return categoryTasks.map((categoryTask) => {
                const studentTask = student.tasks?.find(
                    (st) => st.task_name === categoryTask.task_name,
                );
                return {
                    id: studentTask?.id || `category_${categoryTask.id}`,
                    task_name: categoryTask.task_name,
                    description: categoryTask.description,
                    is_completed: studentTask?.is_completed || false,
                    completed_by: studentTask?.completed_by,
                    completed_at: studentTask?.completed_at,
                    instructor_notes: studentTask?.instructor_notes,
                    is_category_task: true,
                    category_task_id: categoryTask.id,
                };
            });
        }
        // Fallback to student tasks if no category tasks
        return student.tasks || [];
    };

    const displayTasks = getDisplayTasks();

    // Handle task completion toggle
    const handleTaskToggle = (task, completed) => {
        // Get the active category ID from the activeCategoryTab state
        const categoryId = activeCategoryTab;

        if (!categoryId) {
            console.error("No active category selected");
            return;
        }

        // Check if this is a virtual task (created from category task, not yet saved)
        const isVirtualTask =
            task.id?.toString().startsWith("cat_") ||
            (task.is_category_task && !task.id);
        const isRealStudentTask = task.id && !isVirtualTask;

        if (isRealStudentTask) {
            // This is an existing student task in the database - update it
            router.patch(
                route("student-tasks.update", task.id),
                {
                    is_completed: completed,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        // Data will be refreshed from backend
                    },
                },
            );
        } else {
            // This is a virtual task or category task - create a new student task record
            // MUST include license_category_id to properly isolate by category
            router.post(
                route("student-tasks.store", student.id),
                {
                    task_name: task.task_name,
                    description: task.description || null,
                    order: task.order || 0,
                    license_category_id: categoryId, // CRITICAL: Pass the active category ID
                    is_completed: completed,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        // Data will be refreshed from backend
                    },
                },
            );
        }
    };

    // Handle credential generation
    const handleGenerateCredentials = () => {
        router.patch(
            route("students.update", student.id),
            {
                generate_credentials: true,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowCredentials(true);
                },
            },
        );
    };

    // Handle license pick-up
    const handleLicensePickup = () => {
        router.patch(
            route("students.update", student.id),
            {
                license_picked_up: true,
            },
            {
                preserveScroll: true,
            },
        );
    };

    // Handle archiving
    const handleArchive = () => {
        if (
            confirm(
                "Archive this student? They will be moved to the archive and removed from active list.",
            )
        ) {
            router.patch(
                route("students.update", student.id),
                {
                    is_archived: true,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        router.visit(route("students.index"));
                    },
                },
            );
        }
    };

    // Calculate countdown days
    const getCountdownDays = (date) => {
        if (!date) return null;
        const target = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        target.setHours(0, 0, 0, 0);
        const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
        return diff;
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Student: ${student.full_name}`} />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                        Student Profile
                    </h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">
                        Manage Student Profile
                    </p>
                </div>
            </div>

            <div className="space-y-6 max-w-7xl mx-auto">
                {/* Header Card - Student Info */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden relative mb-6">
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50"></div>
                    <div className="p-4 md:p-8 relative pt-16 md:pt-16">
                        <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
                            <div className="flex flex-col md:flex-row items-center md:items-end space-y-4 md:space-y-0 md:space-x-6 w-full md:w-auto">
                                <div className="relative">
                                    {(() => {
                                        const profilePicUrl =
                                            getProfilePictureUrl(
                                                student.profile_picture,
                                            );
                                        return profilePicUrl ? (
                                            <img
                                                src={profilePicUrl}
                                                alt={student.full_name}
                                                className="w-32 h-32 md:w-40 md:h-40 rounded-2xl object-cover border-4 border-white shadow-sm bg-white relative z-10"
                                                onError={(e) => {
                                                    e.target.style.display =
                                                        "none";
                                                    e.target.nextSibling.style.display =
                                                        "flex";
                                                }}
                                            />
                                        ) : null;
                                    })()}
                                    <div
                                        className={`${student.profile_picture ? "hidden" : "flex"} w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 items-center justify-center shadow-sm border-4 border-white relative z-10`}
                                    >
                                        <User className="w-16 h-16 md:w-20 md:h-20 text-white opacity-90" />
                                    </div>
                                </div>
                                <div className="text-center md:text-left">
                                    <div className="flex flex-col md:flex-row items-center md:items-center space-y-2 md:space-y-0 md:space-x-3 mb-3">
                                        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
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
                                                {formatDate(
                                                    student.admission_date,
                                                )}
                                            </span>
                                        </div>
                                        {student.branch && (
                                            <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg shadow-sm">
                                                <div className="w-2 h-2 rounded-full bg-purple-600"></div>
                                                <span className="text-sm font-bold text-slate-700">
                                                    {student.branch.name}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col items-center md:items-end space-y-3 w-full md:w-auto pb-2">
                                <div className="flex items-center space-x-3">
                                    <span
                                        className={`inline-flex items-center px-4 py-1.5 text-sm font-bold uppercase tracking-widest rounded-full shadow-sm border ${student.status === "active" ? "bg-green-50 text-green-700 border-green-200" : student.status === "completed" ? "bg-blue-50 text-blue-700 border-blue-200" : student.status === "suspended" ? "bg-red-50 text-red-700 border-red-200" : "bg-slate-50 text-slate-700 border-slate-200"}`}
                                    >
                                        <div
                                            className={`w-2 h-2 rounded-full mr-2 ${student.status === "active" ? "bg-green-500" : student.status === "completed" ? "bg-blue-500" : student.status === "suspended" ? "bg-red-500" : "bg-slate-500"}`}
                                        ></div>
                                        {student.status}
                                    </span>
                                </div>
                                {isAdmin && student.username && (
                                    <button
                                        onClick={() =>
                                            setShowCredentialsModal(true)
                                        }
                                        className="inline-flex items-center space-x-2 px-5 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-xl w-full md:w-auto justify-center"
                                    >
                                        <Key className="w-4 h-4" />
                                        <span>View Credentials</span>
                                    </button>
                                )}
                                
                                {isAdmin && (
                                    <button
                                        onClick={() => setShowPaymentModal(true)}
                                        className="inline-flex items-center space-x-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold transition-all shadow-md hover:shadow-xl w-full md:w-auto justify-center"
                                    >
                                        <DollarSign className="w-4 h-4" />
                                        <span>Add Payment</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
                {/* Progress Stepper */}
                <ProgressStepper
                    currentStep={currentStep}
                    isStudent={!isAdmin}
                />

                {/* Progress Tabs */}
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
                                                      : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                                            }
                                        `}
                                        title={
                                            isLocked
                                                ? "This step is locked. Complete previous steps first."
                                                : ""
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

                {/* Tab Content - Registration Step */}
                {activeTab === "registration" && (
                    <div className="space-y-4 md:space-y-6">
                        {/* Credential Generation (Admin only) */}
                        {isAdmin && !student.username && (
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                                <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4">
                                    🔑 Generate Student Login Credentials
                                </h3>
                                <p className="text-sm font-medium text-slate-700 mb-4">
                                    Generate a unique username and password for
                                    this student to access their dashboard.
                                </p>
                                <button
                                    onClick={handleGenerateCredentials}
                                    className="inline-flex items-center space-x-1 md:space-x-2 px-4 py-2 md:px-6 md:py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                                >
                                    <Key className="w-4 h-4 md:w-5 md:h-5" />
                                    <span>Generate Credentials</span>
                                </button>
                            </div>
                        )}

                        {/* Registration Information */}
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6">
                                📌 Registration Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        NIC Number
                                    </label>
                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                        {student.nic || "Not provided"}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">
                                        Registration Date
                                    </label>
                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                        {formatDate(student.admission_date)}
                                    </p>
                                </div>
                            </div>

                            {/* NIC Front Upload & Verification */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                    📄 NIC Front
                                </h4>
                                {(() => {
                                    const doc = getDocumentByType("NIC_Front");
                                    return doc && doc.file_path ? (
                                        <>
                                            <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                    <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-bold text-slate-900">
                                                            NIC Front Uploaded
                                                        </p>
                                                        <p
                                                            className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none"
                                                            title={
                                                                doc.file_name
                                                            }
                                                        >
                                                            {doc.file_name
                                                                .length > 40
                                                                ? doc.file_name.substring(
                                                                      0,
                                                                      40,
                                                                  ) + "..."
                                                                : doc.file_name}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                            student.nic_front_verified
                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                        }`}
                                                    >
                                                        {student.nic_front_verified
                                                            ? "✅ Verified"
                                                            : "🕒 Pending Approval"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <a
                                                        href={route(
                                                            "documents.view",
                                                            doc.id,
                                                        )}
                                                        target="_blank"
                                                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                        title="View"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </a>
                                                    {(isAdmin ||
                                                        user?.id ===
                                                            student.user_id) && (
                                                        <>
                                                            {isAdmin && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleDocumentVerification(
                                                                            "NIC_Front",
                                                                            !student.nic_front_verified,
                                                                        )
                                                                    }
                                                                    className={`p-2 rounded-lg transition-all ${
                                                                        student.nic_front_verified
                                                                            ? "bg-green-100 hover:bg-green-200 text-green-700"
                                                                            : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                                                    }`}
                                                                    title={
                                                                        student.nic_front_verified
                                                                            ? "Unverify"
                                                                            : "Verify"
                                                                    }
                                                                >
                                                                    {student.nic_front_verified ? (
                                                                        <CheckCircle2 className="w-4 h-4" />
                                                                    ) : (
                                                                        <Clock className="w-4 h-4" />
                                                                    )}
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() =>
                                                                    router.delete(
                                                                        route(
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
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div>
                                            <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                                <div className="text-center">
                                                    <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                    <span className="text-sm font-bold text-slate-700">
                                                        Click to upload NIC
                                                        Front
                                                    </span>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/jpg,image/png"
                                                    onChange={(e) => {
                                                        setNicFrontFile(
                                                            e.target.files[0],
                                                        );
                                                        if (e.target.files[0]) {
                                                            handleDocumentUpload(
                                                                "NIC_Front",
                                                                e.target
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

                            {/* NIC Back Upload & Verification */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                    📄 NIC Back
                                </h4>
                                {(() => {
                                    const doc = getDocumentByType("NIC_Back");
                                    return doc && doc.file_path ? (
                                        <>
                                            <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                    <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-bold text-slate-900">
                                                            NIC Back Uploaded
                                                        </p>
                                                        <p
                                                            className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none"
                                                            title={
                                                                doc.file_name
                                                            }
                                                        >
                                                            {doc.file_name
                                                                .length > 40
                                                                ? doc.file_name.substring(
                                                                      0,
                                                                      40,
                                                                  ) + "..."
                                                                : doc.file_name}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                            student.nic_back_verified
                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                        }`}
                                                    >
                                                        {student.nic_back_verified
                                                            ? "✅ Verified"
                                                            : "🕒 Pending Approval"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <a
                                                        href={route(
                                                            "documents.view",
                                                            doc.id,
                                                        )}
                                                        target="_blank"
                                                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                        title="View"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </a>
                                                    {(isAdmin ||
                                                        user?.id ===
                                                            student.user_id) && (
                                                        <>
                                                            {isAdmin && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleDocumentVerification(
                                                                            "NIC_Back",
                                                                            !student.nic_back_verified,
                                                                        )
                                                                    }
                                                                    className={`p-2 rounded-lg transition-all ${
                                                                        student.nic_back_verified
                                                                            ? "bg-green-100 hover:bg-green-200 text-green-700"
                                                                            : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                                                    }`}
                                                                    title={
                                                                        student.nic_back_verified
                                                                            ? "Unverify"
                                                                            : "Verify"
                                                                    }
                                                                >
                                                                    {student.nic_back_verified ? (
                                                                        <CheckCircle2 className="w-4 h-4" />
                                                                    ) : (
                                                                        <Clock className="w-4 h-4" />
                                                                    )}
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() =>
                                                                    router.delete(
                                                                        route(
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
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div>
                                            <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                                <div className="text-center">
                                                    <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                    <span className="text-sm font-bold text-slate-700">
                                                        Click to upload NIC Back
                                                    </span>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/jpg,image/png"
                                                    onChange={(e) => {
                                                        setNicBackFile(
                                                            e.target.files[0],
                                                        );
                                                        if (e.target.files[0]) {
                                                            handleDocumentUpload(
                                                                "NIC_Back",
                                                                e.target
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

                            {/* Medical Report Upload & Verification */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                    🏥 Medical Report
                                </h4>
                                {(() => {
                                    const doc = getDocumentByType("Medical");
                                    return doc && doc.file_path ? (
                                        <>
                                            <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                    <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-bold text-slate-900">
                                                            Medical Report
                                                            Uploaded
                                                        </p>
                                                        <p
                                                            className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none"
                                                            title={
                                                                doc.file_name
                                                            }
                                                        >
                                                            {doc.file_name
                                                                .length > 40
                                                                ? doc.file_name.substring(
                                                                      0,
                                                                      40,
                                                                  ) + "..."
                                                                : doc.file_name}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                            student.medical_report_verified
                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                        }`}
                                                    >
                                                        {student.medical_report_verified
                                                            ? "✅ Verified"
                                                            : "🕒 Pending Approval"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <a
                                                        href={route(
                                                            "documents.view",
                                                            doc.id,
                                                        )}
                                                        target="_blank"
                                                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                        title="View"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </a>
                                                    {(isAdmin ||
                                                        user?.id ===
                                                            student.user_id) && (
                                                        <>
                                                            {isAdmin && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleDocumentVerification(
                                                                            "Medical",
                                                                            !student.medical_report_verified,
                                                                        )
                                                                    }
                                                                    className={`p-2 rounded-lg transition-all ${
                                                                        student.medical_report_verified
                                                                            ? "bg-green-100 hover:bg-green-200 text-green-700"
                                                                            : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                                                    }`}
                                                                    title={
                                                                        student.medical_report_verified
                                                                            ? "Unverify"
                                                                            : "Verify"
                                                                    }
                                                                >
                                                                    {student.medical_report_verified ? (
                                                                        <CheckCircle2 className="w-4 h-4" />
                                                                    ) : (
                                                                        <Clock className="w-4 h-4" />
                                                                    )}
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() =>
                                                                    router.delete(
                                                                        route(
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
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div>
                                            <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                                <div className="text-center">
                                                    <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                    <span className="text-sm font-bold text-slate-700">
                                                        Click to upload Medical
                                                        Report
                                                    </span>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/jpg,image/png"
                                                    onChange={(e) => {
                                                        setMedicalReportFile(
                                                            e.target.files[0],
                                                        );
                                                        if (e.target.files[0]) {
                                                            handleDocumentUpload(
                                                                "Medical",
                                                                e.target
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

                            {/* Profile Picture Upload & Verification */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                    📷 Profile Picture{" "}
                                    <span className="text-red-600">*</span>
                                </h4>
                                {student.profile_picture ? (
                                    <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                                            <img
                                                src={getProfilePictureUrl(
                                                    student.profile_picture,
                                                )}
                                                alt="Profile"
                                                className="w-16 h-16 rounded-lg object-cover border-2 border-slate-300"
                                                onError={(e) => {
                                                    e.target.style.display =
                                                        "none";
                                                }}
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-slate-900">
                                                    Profile Picture Uploaded
                                                </p>
                                                <p className="text-xs text-slate-600">
                                                    Profile photo is set
                                                </p>
                                            </div>
                                            <span
                                                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                    student.profile_picture_verified
                                                        ? "bg-green-100 text-green-800 border border-green-300"
                                                        : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                }`}
                                            >
                                                {student.profile_picture_verified
                                                    ? "✅ Verified"
                                                    : "🕒 Pending Approval"}
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <a
                                                href={getProfilePictureUrl(
                                                    student.profile_picture,
                                                )}
                                                target="_blank"
                                                className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                title="View"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </a>
                                            {isAdmin && (
                                                <button
                                                    onClick={() =>
                                                        handleDocumentVerification(
                                                            "Profile_Picture",
                                                            !student.profile_picture_verified,
                                                        )
                                                    }
                                                    className={`p-2 rounded-lg transition-all ${
                                                        student.profile_picture_verified
                                                            ? "bg-green-100 hover:bg-green-200 text-green-700"
                                                            : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                                    }`}
                                                    title={
                                                        student.profile_picture_verified
                                                            ? "Unverify"
                                                            : "Verify"
                                                    }
                                                >
                                                    {student.profile_picture_verified ? (
                                                        <CheckCircle2 className="w-4 h-4" />
                                                    ) : (
                                                        <Clock className="w-4 h-4" />
                                                    )}
                                                </button>
                                            )}
                                            {(isAdmin ||
                                                user?.id ===
                                                    student.user_id) && (
                                                <button
                                                    onClick={() => {
                                                        const formData =
                                                            new FormData();
                                                        formData.append(
                                                            "profile_picture",
                                                            "",
                                                        );
                                                        formData.append(
                                                            "_method",
                                                            "PATCH",
                                                        );
                                                        router.post(
                                                            route(
                                                                "students.update",
                                                                student.id,
                                                            ),
                                                            formData,
                                                            {
                                                                preserveScroll: true,
                                                                forceFormData: true,
                                                            },
                                                        );
                                                    }}
                                                    className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                    title="Remove"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                            <div className="text-center">
                                                <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                <span className="text-sm font-bold text-slate-700">
                                                    Click to upload Profile
                                                    Picture
                                                </span>
                                                <p className="text-xs text-slate-600 mt-1">
                                                    JPG, JPEG, PNG only. Max 2MB
                                                </p>
                                            </div>
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/jpg,image/png"
                                                required
                                                onChange={(e) => {
                                                    const file =
                                                        e.target.files[0];
                                                    if (file) {
                                                        if (
                                                            file.size >
                                                            2048 * 1024
                                                        ) {
                                                            alert(
                                                                "Profile picture must be less than 2MB.",
                                                            );
                                                            e.target.value = "";
                                                            return;
                                                        }
                                                        const formData =
                                                            new FormData();
                                                        formData.append(
                                                            "profile_picture",
                                                            file,
                                                        );
                                                        formData.append(
                                                            "_method",
                                                            "PATCH",
                                                        );
                                                        router.post(
                                                            route(
                                                                "students.update",
                                                                student.id,
                                                            ),
                                                            formData,
                                                            {
                                                                preserveScroll: true,
                                                                forceFormData: true,
                                                            },
                                                        );
                                                    }
                                                }}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                )}
                            </div>

                            {/* Application Form Upload & Verification */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">
                                    📋 Application Form
                                </h4>
                                {(() => {
                                    const doc =
                                        getDocumentByType("Application");
                                    return doc && doc.file_path ? (
                                        <>
                                            <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                                <div className="flex items-center space-x-3 flex-1 min-w-0">
                                                    <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-bold text-slate-900">
                                                            Application Form
                                                            Uploaded
                                                        </p>
                                                        <p
                                                            className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none"
                                                            title={
                                                                doc.file_name
                                                            }
                                                        >
                                                            {doc.file_name
                                                                .length > 40
                                                                ? doc.file_name.substring(
                                                                      0,
                                                                      40,
                                                                  ) + "..."
                                                                : doc.file_name}
                                                        </p>
                                                    </div>
                                                    <span
                                                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ml-2 ${
                                                            student.application_form_verified
                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                : "bg-yellow-100 text-yellow-800 border border-yellow-300"
                                                        }`}
                                                    >
                                                        {student.application_form_verified
                                                            ? "✅ Verified"
                                                            : "🕒 Pending Approval"}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <a
                                                        href={route(
                                                            "documents.view",
                                                            doc.id,
                                                        )}
                                                        target="_blank"
                                                        className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                        title="View"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </a>
                                                    {(isAdmin ||
                                                        user?.id ===
                                                            student.user_id) && (
                                                        <>
                                                            {isAdmin && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleDocumentVerification(
                                                                            "Application",
                                                                            !student.application_form_verified,
                                                                        )
                                                                    }
                                                                    className={`p-2 rounded-lg transition-all ${
                                                                        student.application_form_verified
                                                                            ? "bg-green-100 hover:bg-green-200 text-green-700"
                                                                            : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                                                                    }`}
                                                                    title={
                                                                        student.application_form_verified
                                                                            ? "Unverify"
                                                                            : "Verify"
                                                                    }
                                                                >
                                                                    {student.application_form_verified ? (
                                                                        <CheckCircle2 className="w-4 h-4" />
                                                                    ) : (
                                                                        <Clock className="w-4 h-4" />
                                                                    )}
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() =>
                                                                    router.delete(
                                                                        route(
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
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div>
                                            <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white hover:border-indigo-500 transition-colors cursor-pointer">
                                                <div className="text-center">
                                                    <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                    <span className="text-sm font-bold text-slate-700">
                                                        Click to upload
                                                        Application Form
                                                    </span>
                                                </div>
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/jpg,image/png"
                                                    onChange={(e) => {
                                                        setApplicationFormFile(
                                                            e.target.files[0],
                                                        );
                                                        if (e.target.files[0]) {
                                                            handleDocumentUpload(
                                                                "Application",
                                                                e.target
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

                            {/* Status Summary */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            NIC Front
                                        </label>
                                        <div className="flex items-center space-x-2">
                                            {student.nic_front_verified ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            NIC Back
                                        </label>
                                        <div className="flex items-center space-x-2">
                                            {student.nic_back_verified ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Medical Report
                                        </label>
                                        <div className="flex items-center space-x-2">
                                            {student.medical_report_verified ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Application Form
                                        </label>
                                        <div className="flex items-center space-x-2">
                                            {student.application_form_verified ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Profile Picture Status
                                        </label>
                                        <div className="flex items-center space-x-2">
                                            {student.profile_picture_verified ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Admin Action Button */}
                            {isAdmin && currentStep === "registration" && (
                                <div className="mt-6 pt-6 border-t border-slate-300">
                                    <p className="text-sm font-bold text-slate-700 mb-4">
                                        {student.nic_front_verified &&
                                        student.nic_back_verified &&
                                        student.medical_report_verified &&
                                        student.application_form_verified &&
                                        student.profile_picture_verified
                                            ? "✅ All documents verified. Student is ready to proceed to Written Exam."
                                            : "⚠️ Please verify all five documents (NIC Front, NIC Back, Medical Report, Application Form, Profile Picture) before moving to next step."}
                                    </p>
                                    <button
                                        onClick={() =>
                                            handleStepProgression(
                                                "written_exam",
                                            )
                                        }
                                        disabled={
                                            !student.nic_front_verified ||
                                            !student.nic_back_verified ||
                                            !student.medical_report_verified ||
                                            !student.application_form_verified ||
                                            !student.profile_picture_verified
                                        }
                                        className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <CheckCircle2 className="w-5 h-5" />
                                        <span>
                                            Mark as Ready for Written Exam
                                        </span>
                                    </button>
                                </div>
                            )}

                            {/* Student Encouragement Message */}
                            {!isAdmin && currentStep === "registration" && (
                                <div className="mt-6 pt-6 border-t border-slate-300">
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <p className="text-slate-900 font-bold">
                                            🚀 You're doing great! Next step:
                                            Written Exam
                                        </p>
                                        <p className="text-sm font-medium text-slate-700 mt-1">
                                            Upload your documents and wait for
                                            admin verification to proceed.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Tab Content - Written Exam Step */}
                {activeTab === "written_exam" && (
                    <div className="space-y-6">
                        {/* Admin View: Show management tools; Instructor View: Hide date pickers and status controls */}
                        <>
                            {/* Exam Date Picker - Admin Only (Hidden for Instructors) */}
                            {isAdmin && (
                                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4">
                                        📅 Schedule Exam Date
                                    </h3>
                                    {!student.exam_scheduled_date ? (
                                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                            <input
                                                type="date"
                                                value={
                                                    data.exam_scheduled_date ||
                                                    ""
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        "exam_scheduled_date",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full sm:w-auto px-4 py-2 bg-white border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                            />
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    if (
                                                        data.exam_scheduled_date
                                                    ) {
                                                        patch(
                                                            route(
                                                                "students.update",
                                                                student.id,
                                                            ),
                                                            {
                                                                preserveScroll: true,
                                                            },
                                                        );
                                                    }
                                                }}
                                                disabled={
                                                    !data.exam_scheduled_date
                                                }
                                                className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Save Exam Date
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="p-4 bg-indigo-50 border-2 border-indigo-300 rounded-lg">
                                            <p className="text-sm font-bold text-slate-900 mb-2">
                                                Exam Scheduled:
                                            </p>
                                            <p className="text-sm sm:text-lg lg:text-xl font-bold text-indigo-700">
                                                {formatDate(
                                                    student.exam_scheduled_date,
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Waiting Message - If no date set (Only for students) */}
                            {!student.exam_scheduled_date &&
                                !isAdmin &&
                                !isInstructor && (
                                    <div className="rounded-2xl bg-yellow-50 border-2 border-yellow-300 shadow-sm p-6 text-center">
                                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                            🕒 Waiting for admin to schedule
                                            your exam time.
                                        </p>
                                    </div>
                                )}

                            {/* Exam Tasks Checklist - Show for admins and instructors */}
                            {examTasks &&
                                examTasks.length > 0 &&
                                (student.exam_scheduled_date ||
                                    isAdmin ||
                                    isInstructor) && (
                                    <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-4 md:p-6">
                                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                                            <BookOpen className="w-6 h-6 text-indigo-600" />
                                            <span>Theory/Exam Lessons</span>
                                        </h3>
                                        <div className="space-y-3">
                                            {examTasks.map((task) => {
                                                const isCompleted =
                                                    task.is_completed || false;
                                                const completedBy =
                                                    task.completed_by;
                                                const canToggle =
                                                    isAdmin ||
                                                    user?.role === "instructor";

                                                // Check if task was completed by admin (for locking)
                                                const completedByAdmin =
                                                    isCompleted &&
                                                    completedBy &&
                                                    (completedBy.is_super_admin ||
                                                        completedBy.is_branch_manager);
                                                const isInstructor =
                                                    user?.role ===
                                                        "instructor" || false;
                                                const isLockedForInstructor =
                                                    isCompleted &&
                                                    isInstructor &&
                                                    !isAdmin &&
                                                    completedByAdmin;
                                                const showToggleButton =
                                                    canToggle &&
                                                    (isAdmin ||
                                                        !isLockedForInstructor);

                                                return (
                                                    <div
                                                        key={task.id}
                                                        className={`p-3 md:p-4 rounded-lg border-2 transition-all ${
                                                            isCompleted
                                                                ? "bg-green-50 border-green-500"
                                                                : "bg-white/50 border-slate-300"
                                                        }`}
                                                    >
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex items-start space-x-3 flex-1 min-w-0">
                                                                <div
                                                                    className={`mt-1 flex-shrink-0 ${isCompleted ? "text-green-600" : "text-slate-400"}`}
                                                                >
                                                                    {isCompleted ? (
                                                                        <CheckCircle2 className="w-6 h-6 md:w-7 md:h-7" />
                                                                    ) : (
                                                                        <Clock className="w-6 h-6 md:w-7 md:h-7" />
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
                                                                    {isCompleted &&
                                                                        completedBy && (
                                                                            <p className="text-xs font-semibold text-slate-900 leading-relaxed mt-2">
                                                                                Done
                                                                                ✅
                                                                                (Completed
                                                                                by:{" "}
                                                                                {completedBy.role ===
                                                                                "instructor"
                                                                                    ? `Instructor ${completedBy.name || "Instructor"}`
                                                                                    : completedBy.name ||
                                                                                      "User"}
                                                                                {task.completed_at &&
                                                                                    ` on ${formatDate(task.completed_at)}`}

                                                                                )
                                                                            </p>
                                                                        )}
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                                                                {showToggleButton &&
                                                                !isLockedForInstructor ? (
                                                                    <button
                                                                        onClick={() => {
                                                                            if (
                                                                                task.student_exam_task_id
                                                                            ) {
                                                                                router.patch(
                                                                                    route(
                                                                                        "student-exam-tasks.update",
                                                                                        task.student_exam_task_id,
                                                                                    ),
                                                                                    {
                                                                                        is_completed:
                                                                                            !isCompleted,
                                                                                    },
                                                                                    {
                                                                                        preserveScroll: true,
                                                                                    },
                                                                                );
                                                                            } else {
                                                                                router.post(
                                                                                    route(
                                                                                        "student-exam-tasks.store",
                                                                                        student.id,
                                                                                    ),
                                                                                    {
                                                                                        exam_task_id:
                                                                                            task.id,
                                                                                        is_completed:
                                                                                            !isCompleted,
                                                                                    },
                                                                                    {
                                                                                        preserveScroll: true,
                                                                                    },
                                                                                );
                                                                            }
                                                                        }}
                                                                        className={`p-2 md:p-3 rounded-lg transition-all shadow-md hover:shadow-sm ${
                                                                            isCompleted
                                                                                ? "bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                                                                                : "bg-green-100 hover:bg-green-200 text-green-700"
                                                                        }`}
                                                                        title={
                                                                            isCompleted
                                                                                ? "Mark as Pending"
                                                                                : "Mark as Done"
                                                                        }
                                                                    >
                                                                        {isCompleted ? (
                                                                            <Clock className="w-5 h-5 md:w-6 md:h-6" />
                                                                        ) : (
                                                                            <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6" />
                                                                        )}
                                                                    </button>
                                                                ) : (
                                                                    <span
                                                                        className={`text-sm font-bold px-3 py-2 rounded-lg ${
                                                                            isCompleted
                                                                                ? "text-green-700 bg-green-50"
                                                                                : "text-slate-900 bg-slate-50"
                                                                        }`}
                                                                    >
                                                                        {isCompleted
                                                                            ? "Done ✅"
                                                                            : "Pending"}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                            {/* IF Date is set: Show Countdown (Admin Only) */}
                            {student.exam_scheduled_date && isAdmin && (
                                <>
                                    {/* Exam Date Countdown */}
                                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4">
                                            📅 Exam Countdown
                                        </h3>
                                        <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-lg">
                                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                                <div>
                                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                                        Exam Date
                                                    </label>
                                                    <p className="text-base sm:text-xl lg:text-2xl font-bold text-indigo-700">
                                                        {formatDate(
                                                            student.exam_scheduled_date,
                                                        )}
                                                    </p>
                                                </div>
                                                <div className="text-left md:text-right">
                                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                                        ⏰ Time Remaining
                                                    </label>
                                                    {(() => {
                                                        const days =
                                                            getCountdownDays(
                                                                student.exam_scheduled_date,
                                                            );
                                                        if (days === null)
                                                            return (
                                                                <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                                    N/A
                                                                </p>
                                                            );
                                                        if (days < 0)
                                                            return (
                                                                <p className="text-sm sm:text-base lg:text-lg font-bold text-red-700">
                                                                    Past Due
                                                                </p>
                                                            );
                                                        if (days === 0)
                                                            return (
                                                                <p className="text-sm sm:text-base lg:text-lg font-bold text-orange-700 animate-pulse">
                                                                    Today!
                                                                </p>
                                                            );
                                                        return (
                                                            <p className="text-base sm:text-xl lg:text-2xl font-bold text-indigo-700">
                                                                {days}{" "}
                                                                {days === 1
                                                                    ? "Day"
                                                                    : "Days"}
                                                            </p>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Exam Status Controls - Admin Only (Hidden for Instructors) */}
                            {isAdmin && (
                                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4">
                                        Exam Status
                                    </h3>
                                    <div className="flex flex-col sm:flex-row gap-2">
                                        <button
                                            onClick={() => {
                                                router.patch(
                                                    route(
                                                        "students.update",
                                                        student.id,
                                                    ),
                                                    {
                                                        exam_status: "Passed",
                                                    },
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                );
                                            }}
                                            className="flex-1 px-4 py-2 rounded-lg font-bold transition-all bg-green-100 hover:bg-green-200 text-green-800 border-2 border-green-300"
                                        >
                                            ✅ Pass
                                        </button>
                                        <button
                                            onClick={() => {
                                                router.patch(
                                                    route(
                                                        "students.update",
                                                        student.id,
                                                    ),
                                                    {
                                                        exam_status: "Failed",
                                                    },
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                );
                                            }}
                                            className="flex-1 px-4 py-2 rounded-lg font-bold transition-all bg-red-100 hover:bg-red-200 text-red-800 border-2 border-red-300"
                                        >
                                            ❌ Fail
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Show Exam Status Info if Passed (Admin Only) */}
                            {student.exam_status === "Passed" && isAdmin && (
                                <div className="rounded-2xl bg-green-50 border-2 border-green-300 shadow-sm p-4 md:p-6">
                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-2">
                                        ✅ Exam Status: Passed
                                    </h3>
                                    <p className="text-sm font-bold text-slate-700">
                                        Student has successfully passed the
                                        Written Exam.
                                    </p>
                                </div>
                            )}
                        </>
                    </div>
                )}

                {/* Tab Content - Trial Step */}
                {activeTab === "trial" && (
                    <div className="space-y-6">
                        {/* Trial Information - Admin Only (Hidden for Instructors) */}
                        {isAdmin && (
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                                <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6">
                                    🚗 Trial Information
                                </h3>

                                {/* Training Period Info & Set Button */}
                                <div className="mb-6 flex items-center justify-between p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-lg">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-1">
                                            📚 Training Time Period
                                        </label>
                                        <p className="text-sm sm:text-lg lg:text-xl font-bold text-indigo-700">
                                            {trainingPeriod > 0
                                                ? `${trainingPeriod} Days`
                                                : "Not Set"}
                                        </p>
                                    </div>
                                    {isAdmin && (
                                        <button
                                            onClick={() =>
                                                setShowTrainingPeriodModal(true)
                                            }
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-md hover:shadow-sm"
                                        >
                                            Set Training Period
                                        </button>
                                    )}
                                </div>

                                {/* Trial Date Countdown */}
                                {student.trial_date && (
                                    <div className="mb-6 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                                    📅 Trial Date
                                                </label>
                                                <p className="text-base sm:text-xl lg:text-2xl font-bold text-indigo-700">
                                                    {formatDate(
                                                        student.trial_date,
                                                    )}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                                    ⏰ Countdown
                                                </label>
                                                {(() => {
                                                    const days =
                                                        getCountdownDays(
                                                            student.trial_date,
                                                        );
                                                    if (days === null)
                                                        return (
                                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-700">
                                                                N/A
                                                            </p>
                                                        );
                                                    if (days < 0)
                                                        return (
                                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-green-700">
                                                                Completed!
                                                            </p>
                                                        );
                                                    if (days === 0)
                                                        return (
                                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-orange-600 animate-pulse">
                                                                Today!
                                                            </p>
                                                        );
                                                    return (
                                                        <p className="text-base sm:text-xl lg:text-2xl font-bold text-indigo-700">
                                                            {days}{" "}
                                                            {days === 1
                                                                ? "Day"
                                                                : "Days"}
                                                        </p>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Warning if training period not set */}
                                {!canSetTrialDate && (
                                    <div className="mb-6 p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                                        <p className="text-sm font-bold text-yellow-800">
                                            ⚠️ Please fill the Training Time
                                            Period before scheduling the trial.
                                        </p>
                                    </div>
                                )}

                                {/* Payment Gate Warning */}
                                {isAdmin && student.balance > 0 && (
                                    <div className="rounded-2xl bg-red-50/80 backdrop-blur-xl border-2 border-red-300 shadow-sm p-4 md:p-6 mb-6">
                                        <div className="flex items-start space-x-3">
                                            <div className="flex-shrink-0">
                                                <span className="text-2xl">
                                                    ⚠️
                                                </span>
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-2">
                                                    Full Payment Required
                                                </h3>
                                                <p className="text-base font-bold text-slate-900 mb-4">
                                                    You must clear the
                                                    outstanding balance of{" "}
                                                    <span className="text-red-700">
                                                        LKR{" "}
                                                        {new Intl.NumberFormat(
                                                            "en-LK",
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            },
                                                        ).format(
                                                            student.balance ||
                                                                0,
                                                        )}
                                                    </span>{" "}
                                                    before scheduling the
                                                    Practical Trial.
                                                </p>
                                                <button
                                                    onClick={() =>
                                                        setShowPaymentModal(
                                                            true,
                                                        )
                                                    }
                                                    className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-all shadow-sm flex items-center space-x-2"
                                                >
                                                    <span>💳</span>
                                                    <span>
                                                        Settle Balance to
                                                        Schedule Trial
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Trial Date & Status Admin Controls */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            Trial Date
                                        </label>
                                        {isAdmin ? (
                                            <div className="space-y-2">
                                                {student.trial_status ===
                                                "Passed" ? (
                                                    <div className="p-3 bg-green-50 border-2 border-green-300 rounded-lg">
                                                        <p className="text-sm font-bold text-green-700">
                                                            ✅ Trial Passed -
                                                            Date is locked
                                                        </p>
                                                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mt-1">
                                                            {student.trial_date
                                                                ? formatDate(
                                                                      student.trial_date,
                                                                  )
                                                                : "Not scheduled"}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <input
                                                            type="date"
                                                            value={
                                                                data.trial_date
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    "trial_date",
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            disabled={
                                                                !canSetTrialDate ||
                                                                student.balance >
                                                                    0
                                                            }
                                                            className={`w-full px-4 py-2 bg-white border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-medium ${
                                                                !canSetTrialDate ||
                                                                student.balance >
                                                                    0
                                                                    ? "opacity-50 cursor-not-allowed"
                                                                    : ""
                                                            }`}
                                                        />
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                if (
                                                                    canSetTrialDate &&
                                                                    student.balance <=
                                                                        0
                                                                ) {
                                                                    patch(
                                                                        route(
                                                                            "students.update",
                                                                            student.id,
                                                                        ),
                                                                        {
                                                                            preserveScroll: true,
                                                                        },
                                                                    );
                                                                }
                                                            }}
                                                            disabled={
                                                                !canSetTrialDate ||
                                                                student.balance >
                                                                    0
                                                            }
                                                            className={`px-4 py-2 rounded-lg font-bold transition-all ${
                                                                canSetTrialDate &&
                                                                student.balance <=
                                                                    0
                                                                    ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                                                                    : "bg-gray-400 text-gray-600 cursor-not-allowed"
                                                            }`}
                                                        >
                                                            Update Date
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        ) : isInstructor ? (
                                            // Instructor: Read-only display
                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                {student.trial_date
                                                    ? formatDate(
                                                          student.trial_date,
                                                      )
                                                    : "Not scheduled"}
                                            </p>
                                        ) : (
                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                {student.trial_date
                                                    ? formatDate(
                                                          student.trial_date,
                                                      )
                                                    : "Not scheduled"}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Practical Training Tasks with Tabbed Navigation */}
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">
                                    ✅ Practical Training Tasks
                                </h3>
                            </div>

                            {/* Tabbed Navigation for Categories */}
                            {categoriesWithTasks &&
                            categoriesWithTasks.length > 0 ? (
                                <>
                                    {/* Category Tabs */}
                                    <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-300 pb-2">
                                        {categoriesWithTasks.map((category) => {
                                            const categoryTasks =
                                                category.tasks || [];
                                            const completedCount =
                                                categoryTasks.filter(
                                                    (t) => t.is_completed,
                                                ).length;
                                            const totalCount =
                                                categoryTasks.length;
                                            const pivotStatus =
                                                category.pivot?.status ||
                                                "pending";
                                            const isActive =
                                                activeCategoryTab ===
                                                category.id;

                                            return (
                                                <button
                                                    key={category.id}
                                                    onClick={() =>
                                                        setActiveCategoryTab(
                                                            category.id,
                                                        )
                                                    }
                                                    className={`px-4 py-2 rounded-lg font-bold text-sm md:text-base transition-all flex items-center space-x-2 ${
                                                        isActive
                                                            ? "bg-indigo-100/80 backdrop-blur-xl border-2 border-indigo-500 text-slate-900 shadow-md"
                                                            : "bg-white border border-slate-300 text-slate-900 hover:bg-white/70"
                                                    }`}
                                                >
                                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-lg shadow-sm">
                                                        {category.letter}
                                                    </span>
                                                    <span className="text-xs md:text-sm font-bold text-slate-900">
                                                        ({completedCount}/
                                                        {totalCount})
                                                    </span>
                                                    {pivotStatus === "pass" && (
                                                        <span className="ml-2 text-green-600">
                                                            ✅
                                                        </span>
                                                    )}
                                                    {pivotStatus === "fail" && (
                                                        <span className="ml-2 text-red-600">
                                                            ❌
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Active Category Content */}
                                    {(() => {
                                        const activeCategory =
                                            categoriesWithTasks.find(
                                                (c) =>
                                                    c.id === activeCategoryTab,
                                            );
                                        if (!activeCategory) return null;

                                        const categoryTasks =
                                            activeCategory.tasks || [];
                                        const pivotStatus =
                                            activeCategory.pivot?.status ||
                                            "pending";
                                        const isPassed = pivotStatus === "pass";
                                        const isFailed = pivotStatus === "fail";

                                        return (
                                            <div className="space-y-6">
                                                {/* Tasks List for Active Category */}
                                                {categoryTasks.length > 0 ? (
                                                    <div className="space-y-3">
                                                        {categoryTasks.map(
                                                            (task) => {
                                                                const isInstructor =
                                                                    user?.role ===
                                                                        "instructor" ||
                                                                    false;
                                                                const canToggle =
                                                                    isAdmin ||
                                                                    isInstructor;

                                                                const completedByRole =
                                                                    task
                                                                        .completed_by
                                                                        ?.role;
                                                                const completedByAdmin =
                                                                    task.is_completed &&
                                                                    task.completed_by &&
                                                                    (task
                                                                        .completed_by
                                                                        ?.is_super_admin ||
                                                                        task
                                                                            .completed_by
                                                                            ?.is_branch_manager ||
                                                                        completedByRole ===
                                                                            "super_admin" ||
                                                                        completedByRole ===
                                                                            "branch_manager");

                                                                const isLockedForInstructor =
                                                                    task.is_completed &&
                                                                    isInstructor &&
                                                                    !isAdmin;
                                                                const isLockedByAdmin =
                                                                    task.is_completed &&
                                                                    completedByAdmin &&
                                                                    isInstructor;
                                                                const canToggleForInstructor =
                                                                    !isInstructor ||
                                                                    (!isLockedForInstructor &&
                                                                        !isLockedByAdmin);
                                                                const showToggleButton =
                                                                    canToggle &&
                                                                    (isAdmin ||
                                                                        canToggleForInstructor);
                                                                const isTaskLocked =
                                                                    isLockedForInstructor ||
                                                                    isLockedByAdmin;

                                                                return (
                                                                    <div
                                                                        key={
                                                                            task.id ||
                                                                            `cat_${task.task_name}`
                                                                        }
                                                                        className={`p-3 md:p-4 rounded-lg border-2 transition-all ${
                                                                            task.is_completed
                                                                                ? "bg-green-50 border-green-500"
                                                                                : "bg-white/50 border-slate-300"
                                                                        }`}
                                                                    >
                                                                        <div className="flex items-start justify-between">
                                                                            <div className="flex items-start space-x-3 flex-1 min-w-0">
                                                                                <div
                                                                                    className={`mt-1 flex-shrink-0 ${task.is_completed ? "text-green-600" : "text-slate-400"}`}
                                                                                >
                                                                                    {task.is_completed ? (
                                                                                        <CheckCircle2 className="w-6 h-6 md:w-7 md:h-7" />
                                                                                    ) : (
                                                                                        <Clock className="w-6 h-6 md:w-7 md:h-7" />
                                                                                    )}
                                                                                </div>
                                                                                <div className="flex-1 min-w-0">
                                                                                    <h4
                                                                                        className={`text-base md:text-lg font-bold ${
                                                                                            task.is_completed
                                                                                                ? "text-green-900"
                                                                                                : "text-slate-900"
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
                                                                                    {task.is_completed &&
                                                                                        task.completed_by && (
                                                                                            <p className="text-xs font-semibold text-slate-700 leading-relaxed mt-2">
                                                                                                Completed
                                                                                                by:{" "}
                                                                                                <span className="text-slate-900 font-bold">
                                                                                                    {task
                                                                                                        .completed_by
                                                                                                        ?.name ||
                                                                                                        "User"}
                                                                                                </span>
                                                                                                {task.completed_at && (
                                                                                                    <>
                                                                                                        {" "}
                                                                                                        on{" "}
                                                                                                        <span className="text-slate-900 font-bold">
                                                                                                            {formatDate(
                                                                                                                task.completed_at,
                                                                                                            )}
                                                                                                        </span>
                                                                                                    </>
                                                                                                )}
                                                                                            </p>
                                                                                        )}
                                                                                </div>
                                                                            </div>
                                                                            <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                                                                                {showToggleButton &&
                                                                                !isTaskLocked ? (
                                                                                    <button
                                                                                        onClick={() =>
                                                                                            handleTaskToggle(
                                                                                                task,
                                                                                                !task.is_completed,
                                                                                            )
                                                                                        }
                                                                                        className={`p-2 md:p-3 rounded-lg transition-all shadow-md hover:shadow-sm ${
                                                                                            task.is_completed
                                                                                                ? "bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                                                                                                : "bg-green-100 hover:bg-green-200 text-green-700"
                                                                                        }`}
                                                                                        title={
                                                                                            task.is_completed
                                                                                                ? "Mark as Pending"
                                                                                                : "Mark as Done"
                                                                                        }
                                                                                    >
                                                                                        {task.is_completed ? (
                                                                                            <Clock className="w-5 h-5 md:w-6 md:h-6" />
                                                                                        ) : (
                                                                                            <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6" />
                                                                                        )}
                                                                                    </button>
                                                                                ) : (
                                                                                    isTaskLocked && (
                                                                                        <div
                                                                                            className="p-2 md:p-3 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed border border-gray-300"
                                                                                            title="🔒 Locked - Task is completed and cannot be modified"
                                                                                        >
                                                                                            <Lock className="w-5 h-5 md:w-6 md:h-6" />
                                                                                        </div>
                                                                                    )
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            },
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-8">
                                                        <ClipboardList className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                                                        <p className="text-sm font-bold text-slate-900">
                                                            No tasks assigned
                                                            for this category.
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Category Summary and Pass/Fail Buttons */}
                                                {categoryTasks.length > 0 && (
                                                    <div className="mt-6 pt-6 border-t border-slate-300">
                                                        <div className="flex items-center justify-between mb-4">
                                                            <span className="text-sm font-bold text-slate-900">
                                                                Category
                                                                Progress
                                                            </span>
                                                            <span className="text-base md:text-lg font-bold text-slate-900">
                                                                {
                                                                    categoryTasks.filter(
                                                                        (t) =>
                                                                            t.is_completed,
                                                                    ).length
                                                                }{" "}
                                                                /{" "}
                                                                {
                                                                    categoryTasks.length
                                                                }{" "}
                                                                Completed
                                                            </span>
                                                        </div>

                                                        {/* Pass/Fail Buttons for Admin */}
                                                        {isAdmin && (
                                                            <div className="mt-4 space-y-3">
                                                                {!isPassed &&
                                                                    !isFailed && (
                                                                        <div className="flex items-center space-x-2">
                                                                            <button
                                                                                onClick={() => {
                                                                                    if (
                                                                                        student.balance >
                                                                                        0
                                                                                    ) {
                                                                                        alert(
                                                                                            "Full payment required. You must clear the outstanding balance before marking trial results.",
                                                                                        );
                                                                                        return;
                                                                                    }
                                                                                    router.patch(
                                                                                        route(
                                                                                            "students.update-trial-category",
                                                                                            {
                                                                                                student:
                                                                                                    student.id,
                                                                                                category:
                                                                                                    activeCategory.id,
                                                                                            },
                                                                                        ),
                                                                                        {
                                                                                            status: "pass",
                                                                                            result_date:
                                                                                                new Date()
                                                                                                    .toISOString()
                                                                                                    .split(
                                                                                                        "T",
                                                                                                    )[0],
                                                                                        },
                                                                                        {
                                                                                            preserveScroll: true,
                                                                                        },
                                                                                    );
                                                                                }}
                                                                                disabled={
                                                                                    student.balance >
                                                                                    0
                                                                                }
                                                                                className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                                                                    student.balance >
                                                                                    0
                                                                                        ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                                                                                        : "bg-green-600 hover:bg-green-700 text-white"
                                                                                }`}
                                                                            >
                                                                                ✅
                                                                                Pass
                                                                            </button>
                                                                            <button
                                                                                onClick={() => {
                                                                                    if (
                                                                                        student.balance >
                                                                                        0
                                                                                    ) {
                                                                                        alert(
                                                                                            "Full payment required. You must clear the outstanding balance before marking trial results.",
                                                                                        );
                                                                                        return;
                                                                                    }
                                                                                    router.patch(
                                                                                        route(
                                                                                            "students.update-trial-category",
                                                                                            {
                                                                                                student:
                                                                                                    student.id,
                                                                                                category:
                                                                                                    activeCategory.id,
                                                                                            },
                                                                                        ),
                                                                                        {
                                                                                            status: "fail",
                                                                                            result_date:
                                                                                                new Date()
                                                                                                    .toISOString()
                                                                                                    .split(
                                                                                                        "T",
                                                                                                    )[0],
                                                                                        },
                                                                                        {
                                                                                            preserveScroll: true,
                                                                                        },
                                                                                    );
                                                                                }}
                                                                                disabled={
                                                                                    student.balance >
                                                                                    0
                                                                                }
                                                                                className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                                                                    student.balance >
                                                                                    0
                                                                                        ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                                                                                        : "bg-red-600 hover:bg-red-700 text-white"
                                                                                }`}
                                                                            >
                                                                                ❌
                                                                                Fail
                                                                            </button>
                                                                        </div>
                                                                    )}

                                                                {/* Retake Date Input for Failed Categories - Admin Only */}
                                                                {isFailed &&
                                                                    isAdmin && (
                                                                        <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                                                                            <label className="block text-sm font-bold text-slate-900 mb-2">
                                                                                Schedule
                                                                                Retake
                                                                                Date
                                                                            </label>
                                                                            <div className="flex items-center space-x-2">
                                                                                <input
                                                                                    type="date"
                                                                                    value={
                                                                                        activeCategory
                                                                                            .pivot
                                                                                            ?.retake_date ||
                                                                                        ""
                                                                                    }
                                                                                    onChange={(
                                                                                        e,
                                                                                    ) => {
                                                                                        router.patch(
                                                                                            route(
                                                                                                "students.update-trial-category",
                                                                                                {
                                                                                                    student:
                                                                                                        student.id,
                                                                                                    category:
                                                                                                        activeCategory.id,
                                                                                                },
                                                                                            ),
                                                                                            {
                                                                                                status: "fail",
                                                                                                retake_date:
                                                                                                    e
                                                                                                        .target
                                                                                                        .value,
                                                                                            },
                                                                                            {
                                                                                                preserveScroll: true,
                                                                                            },
                                                                                        );
                                                                                    }}
                                                                                    className="flex-1 px-4 py-2 bg-white/50 border border-slate-400 rounded-lg text-slate-900 font-bold"
                                                                                />
                                                                            </div>
                                                                            {activeCategory
                                                                                .pivot
                                                                                ?.retake_date && (
                                                                                <p className="text-xs font-bold text-slate-700 mt-2">
                                                                                    Retake
                                                                                    scheduled
                                                                                    for:{" "}
                                                                                    {formatDate(
                                                                                        activeCategory
                                                                                            .pivot
                                                                                            .retake_date,
                                                                                    )}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    )}

                                                                {/* Retake Date Display for Instructors (Read-only) */}
                                                                {isFailed &&
                                                                    isInstructor &&
                                                                    activeCategory
                                                                        .pivot
                                                                        ?.retake_date && (
                                                                        <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                                                                            <label className="block text-sm font-bold text-slate-900 mb-2">
                                                                                Retake
                                                                                Date
                                                                            </label>
                                                                            <p className="text-base font-bold text-slate-900">
                                                                                {formatDate(
                                                                                    activeCategory
                                                                                        .pivot
                                                                                        .retake_date,
                                                                                )}
                                                                            </p>
                                                                        </div>
                                                                    )}

                                                                {/* Status Display */}
                                                                {(isPassed ||
                                                                    isFailed) && (
                                                                    <div
                                                                        className={`p-3 rounded-lg border-2 ${
                                                                            isPassed
                                                                                ? "bg-green-50 border-green-300"
                                                                                : "bg-red-50 border-red-300"
                                                                        }`}
                                                                    >
                                                                        <p
                                                                            className={`text-sm font-bold ${
                                                                                isPassed
                                                                                    ? "text-green-800"
                                                                                    : "text-red-800"
                                                                            }`}
                                                                        >
                                                                            {isPassed
                                                                                ? "✅ Category Passed"
                                                                                : "❌ Category Failed"}
                                                                        </p>
                                                                        {activeCategory
                                                                            .pivot
                                                                            ?.result_date && (
                                                                            <p className="text-xs font-semibold text-slate-700 mt-1">
                                                                                Result
                                                                                Date:{" "}
                                                                                {formatDate(
                                                                                    activeCategory
                                                                                        .pivot
                                                                                        .result_date,
                                                                                )}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Status Display for Non-Admin */}
                                                        {!isAdmin && (
                                                            <div
                                                                className={`p-3 rounded-lg border-2 ${
                                                                    isPassed
                                                                        ? "bg-green-50 border-green-300"
                                                                        : isFailed
                                                                          ? "bg-red-50 border-red-300"
                                                                          : "bg-yellow-50 border-yellow-300"
                                                                }`}
                                                            >
                                                                <span
                                                                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${
                                                                        isPassed
                                                                            ? "bg-green-100 text-green-800"
                                                                            : isFailed
                                                                              ? "bg-red-100 text-red-800"
                                                                              : "bg-yellow-100 text-yellow-800"
                                                                    }`}
                                                                >
                                                                    {isPassed
                                                                        ? "Passed ✅"
                                                                        : isFailed
                                                                          ? "Failed ❌"
                                                                          : "Pending ⏳"}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })()}
                                </>
                            ) : displayTasks && displayTasks.length > 0 ? (
                                <div className="space-y-3">
                                    {displayTasks.map((task) => {
                                        const isInstructor =
                                            user?.role === "instructor" ||
                                            false;
                                        const canToggle =
                                            isAdmin || isInstructor;

                                        // Determine if task was completed by admin
                                        // Check both role enum value and computed flags (for backward compatibility)
                                        const completedByRole =
                                            task.completed_by?.role;
                                        const completedByAdmin =
                                            task.is_completed &&
                                            task.completed_by &&
                                            (task.completed_by
                                                ?.is_super_admin ||
                                                task.completed_by
                                                    ?.is_branch_manager ||
                                                completedByRole ===
                                                    "super_admin" ||
                                                completedByRole ===
                                                    "branch_manager");

                                        // Task locking logic:
                                        // 1. If task is completed AND completed by an admin -> locked for instructors
                                        // 2. If task is completed -> locked for instructors (cannot modify any completed task)
                                        // 3. Admins can always override (can modify any task)
                                        const isLockedForInstructor =
                                            task.is_completed &&
                                            isInstructor &&
                                            !isAdmin;
                                        const isLockedByAdmin =
                                            task.is_completed &&
                                            completedByAdmin &&
                                            isInstructor;

                                        const canToggleForInstructor =
                                            !isInstructor ||
                                            (!isLockedForInstructor &&
                                                !isLockedByAdmin);
                                        const showToggleButton =
                                            canToggle &&
                                            (isAdmin || canToggleForInstructor);
                                        const isTaskLocked =
                                            isLockedForInstructor ||
                                            isLockedByAdmin;

                                        return (
                                            <div
                                                key={task.id}
                                                className={`p-3 md:p-4 rounded-lg border-2 transition-all ${
                                                    task.is_completed
                                                        ? "bg-green-50 border-green-500"
                                                        : "bg-white/50 border-slate-300"
                                                }`}
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                                                        <div
                                                            className={`mt-1 flex-shrink-0 ${task.is_completed ? "text-green-600" : "text-slate-400"}`}
                                                        >
                                                            {task.is_completed ? (
                                                                <CheckCircle2 className="w-6 h-6 md:w-7 md:h-7" />
                                                            ) : (
                                                                <Clock className="w-6 h-6 md:w-7 md:h-7" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h4
                                                                className={`text-base md:text-lg font-bold ${
                                                                    task.is_completed
                                                                        ? "text-green-900"
                                                                        : "text-slate-900"
                                                                }`}
                                                            >
                                                                {task.task_name}
                                                            </h4>
                                                            {task.description && (
                                                                <p className="text-xs md:text-sm font-medium text-slate-700 mt-1">
                                                                    {
                                                                        task.description
                                                                    }
                                                                </p>
                                                            )}
                                                            {task.is_completed && (
                                                                <div className="mt-2 space-y-1">
                                                                    <div className="flex items-center space-x-2">
                                                                        <span className="text-sm font-bold text-green-700 bg-green-100 px-2 py-1 rounded border border-green-300">
                                                                            ✅
                                                                            Done
                                                                        </span>
                                                                    </div>
                                                                    {task.completed_by && (
                                                                        <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                                                                            Completed
                                                                            by:{" "}
                                                                            <span className="text-slate-900 font-bold">
                                                                                {task
                                                                                    .completed_by
                                                                                    ?.name ||
                                                                                    "User"}
                                                                            </span>
                                                                            {task.completed_at && (
                                                                                <>
                                                                                    {" "}
                                                                                    on{" "}
                                                                                    <span className="text-slate-900 font-bold">
                                                                                        {formatDate(
                                                                                            task.completed_at,
                                                                                        )}
                                                                                    </span>
                                                                                </>
                                                                            )}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {task.instructor_notes && (
                                                                <p className="text-xs md:text-sm text-slate-700 mt-2 italic whitespace-pre-wrap">
                                                                    "
                                                                    {
                                                                        task.instructor_notes
                                                                    }
                                                                    "
                                                                </p>
                                                            )}
                                                            {isLockedByAdmin && (
                                                                <p className="text-xs font-semibold text-orange-700 mt-1 bg-orange-50 px-2 py-1 rounded inline-block border border-orange-300">
                                                                    🔒 Locked -
                                                                    Completed by
                                                                    Administrator
                                                                </p>
                                                            )}
                                                            {isLockedForInstructor &&
                                                                !isLockedByAdmin && (
                                                                    <p className="text-xs font-semibold text-slate-700 mt-1 bg-slate-50 px-2 py-1 rounded inline-block border border-slate-300">
                                                                        🔒 Task
                                                                        completed
                                                                        - Cannot
                                                                        be
                                                                        modified
                                                                    </p>
                                                                )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                                                        {showToggleButton &&
                                                        !isTaskLocked ? (
                                                            <button
                                                                onClick={() =>
                                                                    handleTaskToggle(
                                                                        task,
                                                                        !task.is_completed,
                                                                    )
                                                                }
                                                                className={`p-2 md:p-3 rounded-lg transition-all shadow-md hover:shadow-sm ${
                                                                    task.is_completed
                                                                        ? "bg-yellow-100 hover:bg-yellow-200 text-yellow-700"
                                                                        : "bg-green-100 hover:bg-green-200 text-green-700"
                                                                }`}
                                                                title={
                                                                    task.is_completed
                                                                        ? "Mark as Pending"
                                                                        : "Mark as Done"
                                                                }
                                                            >
                                                                {task.is_completed ? (
                                                                    <Clock className="w-5 h-5 md:w-6 md:h-6" />
                                                                ) : (
                                                                    <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6" />
                                                                )}
                                                            </button>
                                                        ) : (
                                                            isTaskLocked && (
                                                                <div
                                                                    className="p-2 md:p-3 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed border border-gray-300"
                                                                    title={
                                                                        isLockedByAdmin
                                                                            ? "🔒 Locked - Task completed by Administrator and cannot be modified"
                                                                            : "🔒 Locked - Task is completed and cannot be modified"
                                                                    }
                                                                >
                                                                    <Lock className="w-5 h-5 md:w-6 md:h-6" />
                                                                </div>
                                                            )
                                                        )}
                                                        {showToggleButton &&
                                                            isAdmin &&
                                                            task.is_completed && (
                                                                <button
                                                                    onClick={() =>
                                                                        handleTaskToggle(
                                                                            task,
                                                                            !task.is_completed,
                                                                        )
                                                                    }
                                                                    className="p-2 md:p-3 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 transition-all shadow-md hover:shadow-sm"
                                                                    title="Admin Override: Mark as Pending"
                                                                >
                                                                    <Clock className="w-5 h-5 md:w-6 md:h-6" />
                                                                </button>
                                                            )}
                                                        {/* Only show delete for non-category tasks (legacy tasks) */}
                                                        {isAdmin &&
                                                            (user?.is_super_admin ||
                                                                user?.is_branch_manager) &&
                                                            !task.is_category_task && (
                                                                <button
                                                                    onClick={() => {
                                                                        if (
                                                                            confirm(
                                                                                "Delete this task?",
                                                                            )
                                                                        ) {
                                                                            router.delete(
                                                                                route(
                                                                                    "student-tasks.destroy",
                                                                                    task.id,
                                                                                ),
                                                                                {
                                                                                    preserveScroll: true,
                                                                                },
                                                                            );
                                                                        }
                                                                    }}
                                                                    className="p-2 md:p-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                                                                </button>
                                                            )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-8 md:py-12">
                                    <ClipboardList className="w-12 h-12 md:w-16 md:h-16 text-slate-400 mx-auto mb-4" />
                                    <p className="text-sm md:text-base font-bold text-slate-900">
                                        No tasks assigned yet.
                                    </p>
                                    {isAdmin &&
                                        (user?.is_super_admin ||
                                            user?.is_branch_manager) && (
                                            <p className="text-xs md:text-sm text-slate-600 mt-1">
                                                Tasks are defined in License
                                                Categories.
                                            </p>
                                        )}
                                </div>
                            )}

                            {/* Task Progress Summary */}
                            {displayTasks && displayTasks.length > 0 && (
                                <div className="mt-6 pt-6 border-t border-slate-300">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-bold text-slate-900">
                                            Progress
                                        </span>
                                        <span className="text-base md:text-lg font-bold text-slate-900">
                                            {
                                                displayTasks.filter(
                                                    (t) => t.is_completed,
                                                ).length
                                            }{" "}
                                            / {displayTasks.length} Completed
                                        </span>
                                    </div>
                                    <div className="mt-2 w-full bg-slate-200 rounded-full h-2 md:h-3">
                                        <div
                                            className="bg-green-600 h-2 md:h-3 rounded-full transition-all duration-500"
                                            style={{
                                                width: `${(displayTasks.filter((t) => t.is_completed).length / displayTasks.length) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Global Progression Lock Notice */}
                        {isAdmin &&
                            currentStep === "trial" &&
                            categoriesWithTasks &&
                            categoriesWithTasks.length > 0 && (
                                <div className="mt-6 rounded-2xl bg-white border border-slate-300 shadow-sm p-4 md:p-6">
                                    {(() => {
                                        const allCategoriesPassed =
                                            categoriesWithTasks.every(
                                                (cat) =>
                                                    cat.pivot?.status ===
                                                    "pass",
                                            );
                                        const allTasksCompleted =
                                            categoriesWithTasks.every((cat) => {
                                                const tasks = cat.tasks || [];
                                                return (
                                                    tasks.length > 0 &&
                                                    tasks.every(
                                                        (t) => t.is_completed,
                                                    )
                                                );
                                            });
                                        // Strict check: Trial date must be set
                                        const trialDateSet =
                                            !!student.trial_date;
                                        // Strict check: All categories must have result_date (trial completed)
                                        const allCategoriesHaveResultDate =
                                            categoriesWithTasks.every(
                                                (cat) =>
                                                    !!cat.pivot?.result_date,
                                            );

                                        const canProceedToStep4 =
                                            allCategoriesPassed &&
                                            allTasksCompleted &&
                                            trialDateSet &&
                                            allCategoriesHaveResultDate;

                                        return (
                                            <>
                                                {!canProceedToStep4 && (
                                                    <div className="mb-4 p-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                                                        <p className="text-sm font-bold text-slate-900">
                                                            ⚠️ Requirements to
                                                            proceed to License
                                                            Issued:
                                                        </p>
                                                        <ul className="text-xs font-bold text-slate-900 mt-2 ml-4 list-disc">
                                                            {!trialDateSet && (
                                                                <li>
                                                                    Trial Date
                                                                    must be set
                                                                </li>
                                                            )}
                                                            {!allCategoriesHaveResultDate && (
                                                                <li>
                                                                    All
                                                                    categories
                                                                    must have
                                                                    trial
                                                                    results
                                                                    recorded
                                                                </li>
                                                            )}
                                                            {!allCategoriesPassed && (
                                                                <li>
                                                                    All
                                                                    categories
                                                                    must be
                                                                    marked as
                                                                    "Pass"
                                                                </li>
                                                            )}
                                                            {!allTasksCompleted && (
                                                                <li>
                                                                    All
                                                                    practical
                                                                    tasks must
                                                                    be completed
                                                                </li>
                                                            )}
                                                        </ul>
                                                    </div>
                                                )}
                                                <button
                                                    onClick={() =>
                                                        handleStepProgression(
                                                            "license_issued",
                                                        )
                                                    }
                                                    disabled={
                                                        !canProceedToStep4
                                                    }
                                                    className={`w-full inline-flex items-center justify-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold transition-all duration-200 shadow-sm hover:shadow-xl ${
                                                        canProceedToStep4
                                                            ? "hover:bg-indigo-700"
                                                            : "opacity-50 cursor-not-allowed"
                                                    }`}
                                                >
                                                    <CheckCircle2 className="w-5 h-5" />
                                                    <span>
                                                        All Categories Passed -
                                                        Proceed to License
                                                    </span>
                                                </button>
                                            </>
                                        );
                                    })()}
                                </div>
                            )}

                        {/* Fallback for legacy single category */}
                        {isAdmin &&
                            currentStep === "trial" &&
                            (!categoriesWithTasks ||
                                categoriesWithTasks.length === 0) && (
                                <div className="mt-6 rounded-2xl bg-white border border-slate-300 shadow-sm p-4 md:p-6">
                                    {(() => {
                                        const totalTasks =
                                            displayTasks?.length || 0;
                                        const completedTasks =
                                            displayTasks?.filter(
                                                (t) => t.is_completed,
                                            ).length || 0;
                                        const allTasksCompleted =
                                            totalTasks > 0 &&
                                            completedTasks === totalTasks;
                                        // Strict check: Trial date and trial status must be set
                                        const trialDateSet =
                                            !!student.trial_date;
                                        const trialStatusSet =
                                            student.trial_status &&
                                            student.trial_status !== "Pending";

                                        const canProceedToStep4 =
                                            allTasksCompleted &&
                                            trialDateSet &&
                                            trialStatusSet;

                                        return (
                                            <>
                                                {!canProceedToStep4 && (
                                                    <div className="mb-4 p-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                                                        <p className="text-sm font-bold text-slate-900">
                                                            ⚠️ Requirements to
                                                            proceed to License
                                                            Issued:
                                                        </p>
                                                        <ul className="text-xs font-bold text-slate-900 mt-2 ml-4 list-disc">
                                                            {!trialDateSet && (
                                                                <li>
                                                                    Trial Date
                                                                    must be set
                                                                </li>
                                                            )}
                                                            {!trialStatusSet && (
                                                                <li>
                                                                    Trial Result
                                                                    must be set
                                                                    (Pass/Fail)
                                                                </li>
                                                            )}
                                                            {!allTasksCompleted && (
                                                                <li>
                                                                    All
                                                                    practical
                                                                    tasks must
                                                                    be completed
                                                                </li>
                                                            )}
                                                        </ul>
                                                    </div>
                                                )}
                                                <button
                                                    onClick={() =>
                                                        handleStepProgression(
                                                            "license_issued",
                                                        )
                                                    }
                                                    disabled={
                                                        !canProceedToStep4
                                                    }
                                                    className={`w-full inline-flex items-center justify-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold transition-all duration-200 shadow-sm hover:shadow-xl ${
                                                        canProceedToStep4
                                                            ? "hover:bg-indigo-700"
                                                            : "opacity-50 cursor-not-allowed"
                                                    }`}
                                                >
                                                    <CheckCircle2 className="w-5 h-5" />
                                                    <span>
                                                        Pass Trial & Proceed to
                                                        License
                                                    </span>
                                                </button>
                                            </>
                                        );
                                    })()}
                                </div>
                            )}
                    </div>
                )}

                {/* Tab Content - License Issued Step */}
                {activeTab === "license_issued" && (
                    <div className="space-y-4 md:space-y-6">
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 md:p-12 text-center">
                            {/* Conditional Messaging Based on license_pickup_date */}
                            {!student.license_pickup_date ? (
                                <div className="space-y-4">
                                    <p className="text-xl md:text-2xl font-bold text-slate-900 mb-2">
                                        All tasks completed. Waiting for license
                                        issue.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4 md:space-y-6">
                                    <p className="text-xl md:text-2xl font-bold text-slate-900 mb-4">
                                        ✅ Your license is ready! Please come
                                        and pick it up on{" "}
                                        {formatDate(
                                            student.license_pickup_date,
                                        )}
                                        .
                                    </p>

                                    {/* Pick-up Date in Green Glass Box with Countdown */}
                                    <div className="mt-6 md:mt-8 rounded-2xl bg-green-50/80 backdrop-blur-xl border-2 border-green-300 shadow-sm p-4 md:p-8 text-center max-w-3xl mx-auto">
                                        <div className="mb-4">
                                            <p className="text-sm font-bold text-slate-900 mb-2">
                                                📅 Pick-up Date
                                            </p>
                                            <p className="text-2xl md:text-3xl font-bold text-green-700 mb-6">
                                                {formatDate(
                                                    student.license_pickup_date,
                                                )}
                                            </p>
                                        </div>

                                        {/* Countdown Timer */}
                                        <div className="mt-4">
                                            <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-4">
                                                ⏰ Countdown
                                            </h3>
                                            {(() => {
                                                const pickupDate = new Date(
                                                    student.license_pickup_date,
                                                );
                                                const now = new Date();
                                                const diff = pickupDate - now;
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
                                                        <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                                                            <p className="text-2xl md:text-3xl font-bold text-red-700 mb-2">
                                                                ⏰ Past Due
                                                            </p>
                                                            <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                                Pick-up date has
                                                                passed
                                                            </p>
                                                        </div>
                                                    );
                                                }

                                                return (
                                                    <div className="grid grid-cols-3 gap-2 md:gap-4 max-w-2xl mx-auto">
                                                        <div className="bg-white border-2 border-green-300 rounded-xl p-3 md:p-6">
                                                            <p className="text-2xl md:text-4xl font-bold text-green-700">
                                                                {days}
                                                            </p>
                                                            <p className="text-xs md:text-sm font-bold text-slate-900 mt-1 md:mt-2">
                                                                Days
                                                            </p>
                                                        </div>
                                                        <div className="bg-white border-2 border-green-300 rounded-xl p-3 md:p-6">
                                                            <p className="text-2xl md:text-4xl font-bold text-green-700">
                                                                {hours}
                                                            </p>
                                                            <p className="text-xs md:text-sm font-bold text-slate-900 mt-1 md:mt-2">
                                                                Hours
                                                            </p>
                                                        </div>
                                                        <div className="bg-white border-2 border-green-300 rounded-xl p-3 md:p-6">
                                                            <p className="text-2xl md:text-4xl font-bold text-green-700">
                                                                {minutes}
                                                            </p>
                                                            <p className="text-xs md:text-sm font-bold text-slate-900 mt-1 md:mt-2">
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
                                <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                    <Calendar className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                    <h3 className="font-bold text-slate-900 mb-1">
                                        Registration Date
                                    </h3>
                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-700">
                                        {formatDate(student.admission_date)}
                                    </p>
                                </div>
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

                            {/* License Pick-up Countdown - Only show if license_pickup_date is set (already shown in conditional messaging above, so this section can be removed or kept for consistency) */}

                            {/* License Number Section - Admin Only */}
                            {isAdmin && (
                                <div className="mt-6 md:mt-8 rounded-2xl bg-white border-2 border-slate-300 shadow-sm p-4 md:p-6">
                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4">
                                        📋 License Information
                                    </h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-900 mb-2">
                                                License Number
                                            </label>
                                            <input
                                                type="text"
                                                value={
                                                    data.license_number || ""
                                                }
                                                onChange={(e) =>
                                                    setData(
                                                        "license_number",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full px-4 py-2 bg-white border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                                placeholder="Enter license number"
                                            />
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    patch(
                                                        route(
                                                            "students.update",
                                                            student.id,
                                                        ),
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    );
                                                }}
                                                className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition-all"
                                            >
                                                Save License Number
                                            </button>
                                        </div>
                                        {student.license_number && (
                                            <div className="p-3 bg-green-50 border-2 border-green-300 rounded-lg">
                                                <p className="text-sm font-bold text-slate-900">
                                                    Current License Number:
                                                </p>
                                                <p className="text-sm sm:text-base lg:text-lg font-bold text-green-700">
                                                    {student.license_number}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* License Pick-up Section - Admin Only (Hidden for Instructors) */}
                            {isAdmin && (
                                <div className="mt-6 md:mt-8 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 shadow-sm p-4 md:p-6">
                                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6">
                                        📦 License Pick-up
                                    </h3>

                                    {student.license_picked_up ? (
                                        <div className="p-4 bg-green-50 border border-green-300 rounded-lg">
                                            <div className="flex items-center justify-center space-x-2 mb-2">
                                                <CheckCircle2 className="w-6 h-6 text-green-600" />
                                                <p className="text-sm sm:text-base lg:text-lg font-bold text-green-700">
                                                    License Picked Up
                                                </p>
                                            </div>
                                            {student.license_pickup_date && (
                                                <p className="text-sm font-bold text-slate-900">
                                                    Pick-up Date:{" "}
                                                    {formatDate(
                                                        student.license_pickup_date,
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                                    License Pick-up Date
                                                </label>
                                                {isAdmin ? (
                                                    <div className="flex items-center justify-center space-x-2">
                                                        <input
                                                            type="date"
                                                            value={
                                                                data.license_pickup_date
                                                            }
                                                            onChange={(e) =>
                                                                setData(
                                                                    "license_pickup_date",
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            className="px-4 py-2 bg-white border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                                        />
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                patch(
                                                                    route(
                                                                        "students.update",
                                                                        student.id,
                                                                    ),
                                                                    {
                                                                        preserveScroll: true,
                                                                    },
                                                                );
                                                            }}
                                                            className="px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all"
                                                        >
                                                            Set Date
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-700">
                                                        {student.license_pickup_date
                                                            ? formatDate(
                                                                  student.license_pickup_date,
                                                              )
                                                            : "Not set"}
                                                    </p>
                                                )}
                                            </div>

                                            {isAdmin && (
                                                <button
                                                    onClick={
                                                        handleLicensePickup
                                                    }
                                                    className="w-full px-4 py-2 md:px-6 md:py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                                                >
                                                    ✅ Mark License as Picked Up
                                                </button>
                                            )}

                                            {!isAdmin && (
                                                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                                    <p className="text-sm font-bold text-slate-900">
                                                        📍 Please visit the
                                                        office to pick up your
                                                        license.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Archiving Section (Admin only) */}
                            {isAdmin &&
                                student.license_picked_up &&
                                !student.is_archived && (
                                    <div className="mt-6 md:mt-8 rounded-2xl bg-yellow-50 border-2 border-yellow-300 shadow-sm p-4 md:p-6">
                                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-4">
                                            📦 Archive Student
                                        </h3>
                                        <p className="text-sm font-bold text-slate-700 mb-4">
                                            Once the license is picked up, you
                                            can archive this student to keep the
                                            active list clean. Archived students
                                            will be moved to a separate archive
                                            view.
                                        </p>
                                        <button
                                            onClick={handleArchive}
                                            className="inline-flex items-center space-x-1 md:space-x-2 px-4 py-2 md:px-6 md:py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                                        >
                                            <Archive className="w-4 h-4 md:w-5 md:h-5" />
                                            <span>Archive Student</span>
                                        </button>
                                    </div>
                                )}

                            {student.is_archived && (
                                <div className="mt-6 md:mt-8 p-4 bg-gray-100 border border-gray-300 rounded-lg">
                                    <div className="flex items-center justify-center space-x-2">
                                        <Archive className="w-5 h-5 text-gray-600" />
                                        <p className="text-sm sm:text-base lg:text-lg font-bold text-gray-700">
                                            This student has been archived.
                                        </p>
                                    </div>
                                    {student.archived_at && (
                                        <p className="text-sm font-medium text-gray-600 mt-2">
                                            Archived on:{" "}
                                            {formatDate(student.archived_at)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Payment Modal - Hide for instructors */}
            {showPaymentModal && !user?.is_instructor && (
                <PaymentModal
                    student={student}
                    onClose={() => setShowPaymentModal(false)}
                />
            )}

            {/* Credentials Modal - Admin Only */}
            {isAdmin && showCredentialsModal && student.username && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 md:p-4">
                    <div className="rounded-2xl bg-white border-2 border-indigo-300 shadow-2xl p-4 md:p-8 max-w-md w-full max-h-[95vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4 md:mb-6">
                            <h3 className="text-xl md:text-2xl font-bold text-slate-900">
                                🔑 Student Credentials
                            </h3>
                            <button
                                onClick={() => setShowCredentialsModal(false)}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                            >
                                <XCircle className="w-5 h-5 text-slate-600" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">
                                    Username
                                </label>
                                <div className="flex items-center space-x-2">
                                    <p className="text-sm md:text-lg font-bold text-slate-900 flex-1 bg-white/50 px-3 py-2 md:px-4 md:py-2 rounded-lg border border-slate-300 break-all">
                                        {student.username}
                                    </p>
                                    <button
                                        onClick={() =>
                                            navigator.clipboard.writeText(
                                                student.username,
                                            )
                                        }
                                        className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                        title="Copy Username"
                                    >
                                        <FileText className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">
                                    Password
                                </label>
                                <div className="flex items-center space-x-2">
                                    <p className="text-sm md:text-lg font-bold text-slate-900 flex-1 bg-white/50 px-3 py-2 md:px-4 md:py-2 rounded-lg border border-slate-300 break-all">
                                        {showPassword
                                            ? plainPassword || "Not available"
                                            : "••••••••"}
                                    </p>
                                    <button
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                        title={
                                            showPassword
                                                ? "Hide Password"
                                                : "Show Password"
                                        }
                                    >
                                        {showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )}
                                    </button>
                                    {showPassword && plainPassword && (
                                        <button
                                            onClick={() =>
                                                navigator.clipboard.writeText(
                                                    plainPassword,
                                                )
                                            }
                                            className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                            title="Copy Password"
                                        >
                                            <FileText className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                            {student.email && (
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">
                                        Email (Login)
                                    </label>
                                    <p className="text-xs md:text-sm font-bold text-slate-900 bg-white/50 px-3 py-2 md:px-4 md:py-2 rounded-lg border border-slate-300 break-all">
                                        {student.email}
                                    </p>
                                </div>
                            )}
                        </div>
                        <div className="mt-6 pt-6 border-t border-slate-300">
                            <p className="text-xs font-bold text-slate-900 text-center">
                                ⚠️ Save these credentials securely. Password
                                cannot be retrieved later.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Training Period Modal */}
            {showTrainingPeriodModal && (
                <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => setShowTrainingPeriodModal(false)}
                    />

                    {/* Modal Content */}
                    <div className="relative bg-white/80 backdrop-blur-3xl p-8 rounded-[2rem] shadow-2xl w-full max-w-md border border-white/40">
                        <h2 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900 mb-6">
                            Set Training Time Period
                        </h2>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                patchTrainingPeriod(
                                    route("students.update", student.id),
                                    {
                                        preserveScroll: true,
                                        onSuccess: (page) => {
                                            setShowTrainingPeriodModal(false);
                                            // Update the student prop immediately to unlock trial date picker
                                            const updatedStudent =
                                                page.props.student || student;
                                            // Force a reload of the student data
                                            router.reload({
                                                only: ["student"],
                                                onSuccess: () => {
                                                    // Update local state if needed
                                                    window.location.reload();
                                                },
                                            });
                                        },
                                    },
                                );
                            }}
                            className="space-y-6"
                        >
                            <div>
                                <label
                                    htmlFor="training_time_period"
                                    className="block text-sm font-bold text-slate-900 mb-2"
                                >
                                    Training Time Period (Days)
                                </label>
                                <input
                                    type="number"
                                    id="training_time_period"
                                    min="0"
                                    value={
                                        trainingPeriodData.training_time_period
                                    }
                                    onChange={(e) =>
                                        setTrainingPeriodData(
                                            "training_time_period",
                                            parseInt(e.target.value) || 0,
                                        )
                                    }
                                    className="w-full px-4 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    required
                                />
                                {trainingPeriodErrors.training_time_period && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {
                                            trainingPeriodErrors.training_time_period
                                        }
                                    </p>
                                )}
                                <p className="mt-2 text-xs font-semibold text-slate-700">
                                    Enter the number of training days required
                                    before scheduling the trial.
                                </p>
                            </div>

                            <div className="flex items-center justify-end space-x-4">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowTrainingPeriodModal(false)
                                    }
                                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-slate-900 rounded-lg font-bold transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={trainingPeriodProcessing}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {trainingPeriodProcessing
                                        ? "Saving..."
                                        : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={() => {
                    setDeleting(true);
                    router.delete(route("students.destroy", student.id), {
                        preserveScroll: false,
                        onSuccess: () => {
                            router.visit(route("students.index"));
                        },
                        onError: () => {
                            setDeleting(false);
                        },
                    });
                }}
                title="Delete Student"
                message={`Are you sure you want to delete "${student.full_name}"? All associated data (payments, sessions, documents, user account) will be permanently deleted.`}
                itemName="student"
                processing={deleting}
            />
            {/* Receipt History Modal */}
            {showReceiptHistoryModal && (
                <ReceiptHistoryModal
                    payments={student.payments}
                    onClose={() => setShowReceiptHistoryModal(false)}
                />
            )}
        </AuthenticatedLayout>
    );
}

/**
 * Receipt History Modal Component
 */
function ReceiptHistoryModal({ payments, onClose }) {
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-LK", {
            style: "currency",
            currency: "LKR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    const handlePrint = (paymentId) => {
        window.open(route("payments.receipt", paymentId), "_blank");
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                {/* Background overlay */}
                <div
                    className="fixed inset-0 transition-opacity bg-black/30 backdrop-blur-sm"
                    onClick={onClose}
                />

                {/* Modal panel */}
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
                    <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg leading-6 font-medium text-slate-900 flex items-center">
                                <FileText className="w-5 h-5 mr-2 text-blue-600" />
                                Payment & Receipt History
                            </h3>
                            <button
                                onClick={onClose}
                                className="text-slate-400 hover:text-slate-500 focus:outline-none"
                            >
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="mt-4">
                            {payments && payments.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200">
                                        <thead className="bg-slate-50">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                                                >
                                                    Date
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                                                >
                                                    Receipt No
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                                                >
                                                    Amount
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                                                >
                                                    Method
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider"
                                                >
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-slate-200">
                                            {payments.map((payment) => (
                                                <tr
                                                    key={payment.id}
                                                    className="hover:bg-slate-50"
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                                        {formatDate(
                                                            payment.payment_date,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                                                        #
                                                        {String(
                                                            payment.id,
                                                        ).padStart(6, "0")}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold text-green-600">
                                                        {formatCurrency(
                                                            payment.amount,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                                        {payment.payment_method}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <button
                                                            onClick={() =>
                                                                handlePrint(
                                                                    payment.id,
                                                                )
                                                            }
                                                            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                                        >
                                                            <FileText className="w-3 h-3 mr-1" />
                                                            Print
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-8 bg-slate-50 rounded-lg border border-dashed border-slate-300">
                                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                                    <p className="text-slate-500">
                                        No payment records found.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="bg-slate-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                        <button
                            type="button"
                            className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                            onClick={() => setShowReceiptHistoryModal(false)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
