import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, useForm, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import PaymentModal from "@/Components/PaymentModal";
import DeleteConfirmationModal from "@/Components/DeleteConfirmationModal";
import StudentHeaderCard from "@/Components/Students/Show/StudentHeaderCard";
import RegistrationTab from "@/Components/Students/Show/RegistrationTab";
import RegistrationDetailsTab from "@/Components/Students/Show/RegistrationDetailsTab";
import WrittenExamTab from "@/Components/Students/Show/WrittenExamTab";
import TrialTab from "@/Components/Students/Show/TrialTab";
import LicenseIssuedTab from "@/Components/Students/Show/LicenseIssuedTab";
import CredentialsModal from "@/Components/Students/Show/CredentialsModal";
import TrainingPeriodModal from "@/Components/Students/Show/TrainingPeriodModal";
import ReceiptHistoryModal from "@/Components/Students/Show/ReceiptHistoryModal";
import { Award, Car, ClipboardList, DollarSign } from "lucide-react";

const PROGRESS_TABS = [
    { id: "registration", name: "Payments", emoji: "💳", icon: DollarSign },
    { id: "registration_details", name: "Reg Details", emoji: "📝", icon: ClipboardList },
    { id: "written_exam", name: "Written Exam", emoji: "📝", icon: ClipboardList },
    { id: "trial", name: "Trial", emoji: "🚗", icon: Car },
    { id: "license_issued", name: "License Issued", emoji: "✅", icon: Award },
];

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "-";

const getCountdownDays = (date) => {
    if (!date) return null;
    const target = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    target.setHours(0, 0, 0, 0);
    return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
};

export default function Show({ student }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isAdmin = Boolean(user?.is_super_admin || user?.is_branch_manager || ["saas_admin", "manager", "owner"].includes(user?.role));
    const isInstructor = user?.role === "instructor";
    const plainPassword = page?.props?.plainPassword || null;
    const categoryTasks = page?.props?.categoryTasks || [];
    const categoriesWithTasks = page?.props?.categoriesWithTasks || [];
    const examTasks = page?.props?.examTasks || [];
    const currentStep = student?.current_step || "registration";

    const [activeTab, setActiveTab] = useState("payments");
    const [activeCategoryTab, setActiveCategoryTab] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showCredentialsModal, setShowCredentialsModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showTrainingPeriodModal, setShowTrainingPeriodModal] = useState(false);
    const [showReceiptHistoryModal, setShowReceiptHistoryModal] = useState(false);
    const [trainingPeriod, setTrainingPeriod] = useState(student.training_time_period || 0);

    const { data, setData, patch } = useForm({
        medical_date: student.medical_date || "",
        written_exam_date: student.written_exam_date || "",
        trial_date: student.trial_date || "",
        exam_status: student.exam_status || "Pending",
        exam_scheduled_date: student.exam_scheduled_date || "",
        license_pickup_date: student.license_pickup_date || "",
        license_number: student.license_number || "",
    });

    const {
        data: trainingPeriodData,
        setData: setTrainingPeriodData,
        patch: patchTrainingPeriod,
        processing: trainingPeriodProcessing,
        errors: trainingPeriodErrors,
    } = useForm({ training_time_period: student.training_time_period || 0 });

    useEffect(() => {
        if (categoriesWithTasks.length > 0 && !activeCategoryTab) {
            setActiveCategoryTab(categoriesWithTasks[0].id);
        }
    }, [categoriesWithTasks, activeCategoryTab]);

    useEffect(() => {
        if (page?.props?.flash?.generated_password) {
            setShowCredentialsModal(true);
        }
    }, [page?.props?.flash?.generated_password]);

    useEffect(() => {
        if (student.training_time_period !== undefined) {
            setTrainingPeriod(student.training_time_period || 0);
        }
    }, [student.training_time_period]);

    useEffect(() => {
        if (!activeTab || !PROGRESS_TABS.find((t) => t.id === activeTab)) {
            setActiveTab(currentStep);
        }
    }, [currentStep, activeTab]);

    const displayTasks = categoryTasks.length > 0
        ? categoryTasks.map((ct) => {
            const st = student.tasks?.find((s) => s.task_name === ct.task_name);
            return {
                id: st?.id || `category_${ct.id}`,
                task_name: ct.task_name,
                description: ct.description,
                is_completed: st?.is_completed || false,
                completed_by: st?.completed_by,
                completed_at: st?.completed_at,
                instructor_notes: st?.instructor_notes,
                is_category_task: true,
            };
        })
        : (student.tasks || []);

    const handleTaskToggle = (task, completed) => {
        if (!activeCategoryTab) return;
        const isVirtual = task.id?.toString().startsWith("cat_") || (task.is_category_task && !task.id);
        if (task.id && !isVirtual) {
            router.patch(route("student-tasks.update", task.id), { is_completed: completed }, { preserveScroll: true });
        } else {
            router.post(
                route("student-tasks.store", student.id),
                { task_name: task.task_name, description: task.description || null, order: task.order || 0, license_category_id: activeCategoryTab, is_completed: completed },
                { preserveScroll: true }
            );
        }
    };

    const handleStepProgression = (nextStep) => {
        router.patch(route("students.update", student.id), { current_step: nextStep }, { preserveScroll: true });
    };

    const handleArchive = () => {
        if (confirm("Archive this student? They will be moved to the archive and removed from active list.")) {
            router.patch(route("students.update", student.id), { is_archived: true }, { preserveScroll: true, onSuccess: () => router.visit(route("students.index")) });
        }
    };

    return (
        <AuthenticatedLayout
            pageTitle={student.full_name}
            pageSubtitle={`Index: ${student.index_number || 'N/A'} • Student Profile & Training Progress`}
        >
            <Head title={`Student: ${student.full_name}`} />
            <div className="space-y-4">
                <StudentHeaderCard student={student} isAdmin={isAdmin} formatDate={formatDate} onAddPayment={() => setShowPaymentModal(true)} progressTabs={PROGRESS_TABS} activeTab={activeTab} setActiveTab={setActiveTab} currentStep={currentStep} />
                {activeTab === "registration" && <RegistrationTab student={student} isAdmin={isAdmin} currentStep={currentStep} formatDate={formatDate} formatCurrency={formatCurrency} onStepProgression={handleStepProgression} />}
                {activeTab === "registration_details" && <RegistrationDetailsTab student={student} formatDate={formatDate} />}
                {activeTab === "written_exam" && <WrittenExamTab student={student} user={user} isAdmin={isAdmin} isInstructor={isInstructor} examTasks={examTasks} data={data} setData={setData} patch={patch} formatDate={formatDate} getCountdownDays={getCountdownDays} />}
                {activeTab === "trial" && <TrialTab student={student} user={user} isAdmin={isAdmin} isInstructor={isInstructor} trainingPeriod={trainingPeriod} data={data} setData={setData} patch={patch} formatDate={formatDate} getCountdownDays={getCountdownDays} onOpenTrainingPeriodModal={() => setShowTrainingPeriodModal(true)} categoriesWithTasks={categoriesWithTasks} activeCategoryTab={activeCategoryTab} setActiveCategoryTab={setActiveCategoryTab} displayTasks={displayTasks} onTaskToggle={handleTaskToggle} currentStep={currentStep} onStepProgression={handleStepProgression} />}
                {activeTab === "license_issued" && <LicenseIssuedTab student={student} isAdmin={isAdmin} formatDate={formatDate} onArchive={handleArchive} />}
            </div>
            {showPaymentModal && !user?.is_instructor && <PaymentModal student={student} onClose={() => setShowPaymentModal(false)} />}
            {isAdmin && showCredentialsModal && student.username && <CredentialsModal student={student} plainPassword={plainPassword} showPassword={showPassword} setShowPassword={setShowPassword} onClose={() => setShowCredentialsModal(false)} />}
            {showTrainingPeriodModal && <TrainingPeriodModal studentId={student.id} trainingPeriodData={trainingPeriodData} setTrainingPeriodData={setTrainingPeriodData} patchTrainingPeriod={patchTrainingPeriod} trainingPeriodProcessing={trainingPeriodProcessing} trainingPeriodErrors={trainingPeriodErrors} onClose={() => setShowTrainingPeriodModal(false)} />}
            <DeleteConfirmationModal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} onConfirm={() => { setDeleting(true); router.delete(route("students.destroy", student.id), { preserveScroll: false, onSuccess: () => router.visit(route("students.index")), onError: () => setDeleting(false) }); }} title="Delete Student" message={`Are you sure you want to delete "${student.full_name}"?`} itemName="student" processing={deleting} />
            {showReceiptHistoryModal && <ReceiptHistoryModal payments={student.payments} onClose={() => setShowReceiptHistoryModal(false)} />}
        </AuthenticatedLayout>
    );
}
