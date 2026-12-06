import { AlertTriangle, CheckCircle2 } from "lucide-react";
import TrialScheduleCard from "./TrialScheduleCard";
import TrialCategoryResultCard from "./TrialCategoryResultCard";

export default function TrialTab({
    student,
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
    resultLogs = [],
    currentStep,
    onStepProgression,
}) {
    const activeCategory = (categoriesWithTasks || []).find((c) => c.id === activeCategoryTab);
    const hasCategories = categoriesWithTasks && categoriesWithTasks.length > 0;

    const allCategoriesPassed = hasCategories && categoriesWithTasks.every((c) => c.pivot?.status === "pass");
    const allHaveResultDate = hasCategories && categoriesWithTasks.every((c) => !!c.pivot?.result_date);
    const canProceedMulti = allCategoriesPassed && !!student.trial_date && allHaveResultDate;

    const legacyTotal = displayTasks?.length || 0;
    const legacyDone = displayTasks?.filter((t) => t.is_completed).length || 0;
    const canProceedLegacy = legacyTotal > 0 && legacyDone === legacyTotal && !!student.trial_date && student.trial_status && student.trial_status !== "Pending";

    const trialFailLogs = resultLogs.filter((l) => l.module === "trial_results" && l.action === "failed");
    const failedCategories = (categoriesWithTasks || []).filter((c) => c.pivot?.status === "fail");

    return (
        <div className="space-y-6">
            {(trialFailLogs.length > 0 || failedCategories.length > 0) && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 shadow-xs space-y-2.5">
                    <div className="flex items-center gap-2 text-rose-800">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <h3 className="text-xs sm:text-sm font-black">Practical Trial Failure History</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {trialFailLogs.length > 0
                            ? trialFailLogs.map((log) => {
                                  const details = log.new_values || {};
                                  return (
                                      <div key={log.id} className="bg-white rounded-xl border border-rose-200 px-3.5 py-2.5 text-xs flex flex-col gap-1">
                                          <div className="flex items-center justify-between gap-2">
                                              <span className="font-extrabold text-rose-700">
                                                  Practical Trial — {details.category || "Category"}
                                              </span>
                                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">Failed</span>
                                          </div>
                                          <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-3">
                                              <span>Date: <strong className="text-slate-900">{formatDate(details.date || log.created_at)}</strong></span>
                                              <span>Recorded by: <strong className="text-slate-900">{log.user?.name || details.recorded_by || "System"}</strong></span>
                                              {details.retake_date && (
                                                  <span>Retake: <strong className="text-indigo-700">{formatDate(details.retake_date)}</strong></span>
                                              )}
                                          </div>
                                      </div>
                                  );
                              })
                            : failedCategories.map((cat) => (
                                  <div key={`cat-${cat.id}`} className="bg-white rounded-xl border border-rose-200 px-3.5 py-2.5 text-xs flex flex-col gap-1">
                                      <span className="font-extrabold text-rose-700">Practical Trial — {cat.letter} ({cat.name})</span>
                                      <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-3">
                                          <span>Date: <strong className="text-slate-900">{formatDate(cat.pivot?.result_date)}</strong></span>
                                          {cat.pivot?.retake_date && <span>Retake: <strong className="text-indigo-700">{formatDate(cat.pivot.retake_date)}</strong></span>}
                                      </div>
                                  </div>
                              ))}
                    </div>
                </div>
            )}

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

            {hasCategories && (
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-5">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">🚗 Practical Trial Results by Category</h3>
                    <div className="flex flex-wrap gap-2 mb-4 border-b border-slate-200 pb-3">
                        {categoriesWithTasks.map((category) => {
                            const pivotStatus = category.pivot?.status || "pending";
                            const isActive = activeCategoryTab === category.id;

                            return (
                                <button
                                    key={category.id}
                                    type="button"
                                    onClick={() => setActiveCategoryTab(category.id)}
                                    className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                                        isActive
                                            ? "bg-indigo-50 border border-indigo-500 text-slate-900 shadow-xs"
                                            : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                                    }`}
                                >
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-indigo-600 text-white font-bold text-xs">
                                        {category.letter}
                                    </span>
                                    <span>{category.name}</span>
                                    {pivotStatus === "pass" && <span className="text-green-600">✅</span>}
                                    {pivotStatus === "fail" && <span className="text-red-600">❌</span>}
                                </button>
                            );
                        })}
                    </div>

                    {activeCategory && (
                        <TrialCategoryResultCard
                            studentId={student.id}
                            activeCategory={activeCategory}
                            categoryTasks={activeCategory.tasks || []}
                            isAdmin={isAdmin}
                            isInstructor={isInstructor}
                            formatDate={formatDate}
                        />
                    )}
                </div>
            )}

            {isAdmin && currentStep === "trial" && (
                <div className="mt-6 rounded-2xl bg-white border border-slate-300 shadow-sm p-4 md:p-6">
                    {!(hasCategories ? canProceedMulti : canProceedLegacy) && (
                        <div className="mb-4 p-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                            <p className="text-sm font-bold text-slate-900">⚠️ Requirements to proceed to License Issued:</p>
                            <ul className="text-xs font-bold text-slate-900 mt-2 ml-4 list-disc">
                                {!student.trial_date && <li>Schedule Practical Trial Date</li>}
                                {hasCategories && !allCategoriesPassed && <li>All license categories must be marked Passed</li>}
                            </ul>
                        </div>
                    )}
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                            <CheckCircle2 className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-lg font-black text-slate-900 mb-2">Move to Next Step</h3>
                        <p className="text-sm font-medium text-slate-500 mb-6 max-w-md mx-auto">
                            Once all practical trial categories are passed, proceed to License Issued.
                        </p>
                        <button
                            type="button"
                            disabled={!(hasCategories ? canProceedMulti : canProceedLegacy)}
                            onClick={() => onStepProgression("license_issued")}
                            className="inline-flex items-center space-x-2 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold transition-all shadow-md"
                        >
                            <span>Proceed to License Issued</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
