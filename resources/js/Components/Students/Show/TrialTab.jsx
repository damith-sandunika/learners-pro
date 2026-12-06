import { CheckCircle2 } from "lucide-react";
import TrialScheduleCard from "./TrialScheduleCard";
import TrialCategoryTasksList from "./TrialCategoryTasksList";
import TrialCategoryResultCard from "./TrialCategoryResultCard";

export default function TrialTab({
    student,
    user,
    isAdmin,
    isInstructor,
    trainingPeriod,
    data,
    setData,
    patch,
    formatDate,
    getCountdownDays,
    onOpenTrainingPeriodModal,
    categoriesWithTasks,
    activeCategoryTab,
    setActiveCategoryTab,
    displayTasks,
    onTaskToggle,
    currentStep,
    onStepProgression,
}) {
    const activeCategory = (categoriesWithTasks || []).find((c) => c.id === activeCategoryTab);
    const hasCategories = categoriesWithTasks && categoriesWithTasks.length > 0;

    const allCategoriesPassed = hasCategories && categoriesWithTasks.every((c) => c.pivot?.status === "pass");
    const allCatTasksDone = hasCategories && categoriesWithTasks.every((c) => c.tasks?.length > 0 && c.tasks.every((t) => t.is_completed));
    const allHaveResultDate = hasCategories && categoriesWithTasks.every((c) => !!c.pivot?.result_date);
    const canProceedMulti = allCategoriesPassed && allCatTasksDone && !!student.trial_date && allHaveResultDate;

    const legacyTotal = displayTasks?.length || 0;
    const legacyDone = displayTasks?.filter((t) => t.is_completed).length || 0;
    const canProceedLegacy = legacyTotal > 0 && legacyDone === legacyTotal && !!student.trial_date && student.trial_status && student.trial_status !== "Pending";

    return (
        <div className="space-y-6">
            {isAdmin && (
                <TrialScheduleCard
                    student={student}
                    isAdmin={isAdmin}
                    trainingPeriod={trainingPeriod}
                    data={data}
                    setData={setData}
                    patch={patch}
                    formatDate={formatDate}
                    getCountdownDays={getCountdownDays}
                    onOpenTrainingPeriodModal={onOpenTrainingPeriodModal}
                />
            )}

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-3 md:p-4">
                <h3 className="text-sm font-bold text-slate-900 mb-4">✅ Practical Training Tasks</h3>

                {hasCategories ? (
                    <>
                        <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-300 pb-2">
                            {categoriesWithTasks.map((category) => {
                                const tasks = category.tasks || [];
                                const completed = tasks.filter((t) => t.is_completed).length;
                                const pivotStatus = category.pivot?.status || "pending";
                                const isActive = activeCategoryTab === category.id;

                                return (
                                    <button
                                        key={category.id}
                                        onClick={() => setActiveCategoryTab(category.id)}
                                        className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all flex items-center space-x-1.5 ${
                                            isActive
                                                ? "bg-indigo-100/80 backdrop-blur-xl border border-indigo-500 text-slate-900 shadow-sm"
                                                : "bg-white border border-slate-300 text-slate-900 hover:bg-slate-50"
                                        }`}
                                    >
                                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-indigo-600 text-white font-bold text-sm shadow-sm">
                                            {category.letter}
                                        </span>
                                        <span className="text-xs font-bold text-slate-900">({completed}/{tasks.length})</span>
                                        {pivotStatus === "pass" && <span className="ml-2 text-green-600">✅</span>}
                                        {pivotStatus === "fail" && <span className="ml-2 text-red-600">❌</span>}
                                    </button>
                                );
                            })}
                        </div>

                        {activeCategory && (
                            <div className="space-y-6">
                                <TrialCategoryTasksList
                                    categoryTasks={activeCategory.tasks || []}
                                    user={user}
                                    isAdmin={isAdmin}
                                    formatDate={formatDate}
                                    onTaskToggle={onTaskToggle}
                                />
                                <TrialCategoryResultCard
                                    studentId={student.id}
                                    activeCategory={activeCategory}
                                    categoryTasks={activeCategory.tasks || []}
                                    isAdmin={isAdmin}
                                    isInstructor={isInstructor}
                                    formatDate={formatDate}
                                />
                            </div>
                        )}
                    </>
                ) : (
                    <TrialCategoryTasksList
                        categoryTasks={displayTasks}
                        user={user}
                        isAdmin={isAdmin}
                        formatDate={formatDate}
                        onTaskToggle={onTaskToggle}
                    />
                )}

                {displayTasks && displayTasks.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-slate-300">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-slate-900">Progress</span>
                            <span className="text-base md:text-lg font-bold text-slate-900">
                                {legacyDone} / {legacyTotal} Completed
                            </span>
                        </div>
                        <div className="mt-2 w-full bg-slate-200 rounded-full h-2 md:h-3">
                            <div
                                className="bg-green-600 h-2 md:h-3 rounded-full transition-all duration-500"
                                style={{ width: `${legacyTotal > 0 ? (legacyDone / legacyTotal) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {isAdmin && currentStep === "trial" && (
                <div className="mt-6 rounded-2xl bg-white border border-slate-300 shadow-sm p-4 md:p-6">
                    {!(hasCategories ? canProceedMulti : canProceedLegacy) && (
                        <div className="mb-4 p-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                            <p className="text-sm font-bold text-slate-900">⚠️ Requirements to proceed to License Issued:</p>
                            <ul className="text-xs font-bold text-slate-900 mt-2 ml-4 list-disc">
                                {!student.trial_date && <li>Trial Date must be set</li>}
                                {hasCategories ? (
                                    <>
                                        {!allHaveResultDate && <li>All categories must have trial results recorded</li>}
                                        {!allCategoriesPassed && <li>All categories must be marked as "Pass"</li>}
                                        {!allCatTasksDone && <li>All practical tasks must be completed</li>}
                                    </>
                                ) : (
                                    <>
                                        {(!student.trial_status || student.trial_status === "Pending") && <li>Trial Result must be set (Pass/Fail)</li>}
                                        {legacyDone !== legacyTotal && <li>All practical tasks must be completed</li>}
                                    </>
                                )}
                            </ul>
                        </div>
                    )}
                    <button
                        onClick={() => onStepProgression("license_issued")}
                        disabled={!(hasCategories ? canProceedMulti : canProceedLegacy)}
                        className={`w-full inline-flex items-center justify-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl ${
                            (hasCategories ? canProceedMulti : canProceedLegacy) ? "hover:bg-indigo-700" : "opacity-50 cursor-not-allowed"
                        }`}
                    >
                        <CheckCircle2 className="w-5 h-5" />
                        <span>{hasCategories ? "All Categories Passed - Proceed to License" : "Pass Trial & Proceed to License"}</span>
                    </button>
                </div>
            )}
        </div>
    );
}
