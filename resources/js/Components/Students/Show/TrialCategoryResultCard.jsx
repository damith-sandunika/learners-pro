import { router } from "@inertiajs/react";

export default function TrialCategoryResultCard({
    studentId,
    activeCategory,
    categoryTasks,
    isAdmin,
    isInstructor,
    formatDate,
}) {
    if (!categoryTasks || categoryTasks.length === 0) {
        return null;
    }

    const pivotStatus = activeCategory.pivot?.status || "pending";
    const isPassed = pivotStatus === "pass";
    const isFailed = pivotStatus === "fail";
    const completedCount = categoryTasks.filter((t) => t.is_completed).length;

    const updateTrialCategory = (payload) => {
        router.patch(
            route("students.update-trial-category", { student: studentId, category: activeCategory.id }),
            payload,
            { preserveScroll: true }
        );
    };

    const todayStr = new Date().toISOString().split("T")[0];

    return (
        <div className="mt-6 pt-6 border-t border-slate-300">
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-900">
                    Category Progress: {completedCount} / {categoryTasks.length} Completed
                </span>
            </div>

            {isAdmin && (
                <div className="mt-4 space-y-3">
                    {!isPassed && !isFailed && (
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => updateTrialCategory({ status: "pass", result_date: todayStr })}
                                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-green-600 hover:bg-green-700 text-white"
                            >
                                ✅ Pass
                            </button>
                            <button
                                onClick={() => updateTrialCategory({ status: "fail", result_date: todayStr })}
                                className="flex-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-red-600 hover:bg-red-700 text-white"
                            >
                                ❌ Fail
                            </button>
                        </div>
                    )}

                    {isFailed && (
                        <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                            <label className="block text-sm font-bold text-slate-900 mb-2">Schedule Retake Date</label>
                            <input
                                type="date"
                                value={activeCategory.pivot?.retake_date || ""}
                                onChange={(e) => updateTrialCategory({ status: "fail", retake_date: e.target.value })}
                                className="w-full px-4 py-2 bg-white/50 border border-slate-400 rounded-lg text-slate-900 font-bold"
                            />
                            {activeCategory.pivot?.retake_date && (
                                <p className="text-xs font-bold text-slate-700 mt-2">
                                    Retake scheduled for: {formatDate(activeCategory.pivot.retake_date)}
                                </p>
                            )}
                        </div>
                    )}

                    {(isPassed || isFailed) && (
                        <div className={`p-3 rounded-lg border-2 ${isPassed ? "bg-green-50 border-green-300" : "bg-red-50 border-red-300"}`}>
                            <p className={`text-sm font-bold ${isPassed ? "text-green-800" : "text-red-800"}`}>
                                {isPassed ? "✅ Category Passed" : "❌ Category Failed"}
                            </p>
                            {activeCategory.pivot?.result_date && (
                                <p className="text-xs font-semibold text-slate-700 mt-1">
                                    Result Date: {formatDate(activeCategory.pivot.result_date)}
                                </p>
                            )}
                        </div>
                    )}
                </div>
            )}

            {!isAdmin && (
                <>
                    {isFailed && isInstructor && activeCategory.pivot?.retake_date && (
                        <div className="p-4 mb-3 bg-red-50 border-2 border-red-300 rounded-lg">
                            <label className="block text-sm font-bold text-slate-900 mb-2">Retake Date</label>
                            <p className="text-base font-bold text-slate-900">{formatDate(activeCategory.pivot.retake_date)}</p>
                        </div>
                    )}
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
                            {isPassed ? "Passed ✅" : isFailed ? "Failed ❌" : "Pending ⏳"}
                        </span>
                    </div>
                </>
            )}
        </div>
    );
}
