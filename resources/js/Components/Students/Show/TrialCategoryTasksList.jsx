import { CheckCircle2, ClipboardList, Clock, Lock } from "lucide-react";

export default function TrialCategoryTasksList({
    categoryTasks,
    user,
    isAdmin,
    formatDate,
    onTaskToggle,
}) {
    if (!categoryTasks || categoryTasks.length === 0) {
        return (
            <div className="text-center py-8">
                <ClipboardList className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-sm font-bold text-slate-900">No tasks assigned for this category.</p>
            </div>
        );
    }

    const isInstructor = user?.role === "instructor" || false;
    const canToggle = isAdmin || isInstructor;

    return (
        <div className="space-y-3">
            {categoryTasks.map((task) => {
                const completedByRole = task.completed_by?.role;
                const completedByAdmin =
                    task.is_completed &&
                    task.completed_by &&
                    (task.completed_by?.is_super_admin ||
                        task.completed_by?.is_branch_manager ||
                        completedByRole === "super_admin" ||
                        completedByRole === "branch_manager");

                const isLocked = task.is_completed && isInstructor && (!isAdmin || completedByAdmin);
                const showToggle = canToggle && (isAdmin || !isLocked);

                return (
                    <div
                        key={task.id || `cat_${task.task_name}`}
                        className={`p-3 md:p-4 rounded-lg border-2 transition-all ${
                            task.is_completed ? "bg-green-50 border-green-500" : "bg-white/50 border-slate-300"
                        }`}
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-start space-x-3 flex-1 min-w-0">
                                <div className={`flex-shrink-0 ${task.is_completed ? "text-green-600" : "text-slate-400"}`}>
                                    {task.is_completed ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className={`text-xs font-bold ${task.is_completed ? "text-green-900" : "text-slate-900"}`}>
                                        {task.task_name}
                                    </h4>
                                    {task.is_completed && task.completed_by && (
                                        <p className="text-xs font-semibold text-slate-700 leading-relaxed mt-2">
                                            Completed by: <span className="text-slate-900 font-bold">{task.completed_by?.name || "User"}</span>
                                            {task.completed_at && (
                                                <> on <span className="text-slate-900 font-bold">{formatDate(task.completed_at)}</span></>
                                            )}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                                {showToggle && !isLocked ? (
                                    <button
                                        onClick={() => onTaskToggle(task, !task.is_completed)}
                                        className={`p-1.5 rounded-lg transition-all shadow-sm ${
                                            task.is_completed ? "bg-yellow-100 hover:bg-yellow-200 text-yellow-700" : "bg-green-100 hover:bg-green-200 text-green-700"
                                        }`}
                                        title={task.is_completed ? "Mark as Pending" : "Mark as Done"}
                                    >
                                        {task.is_completed ? <Clock className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                                    </button>
                                ) : (
                                    isLocked && (
                                        <div
                                            className="p-1.5 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed border border-gray-300"
                                            title="🔒 Locked - Task is completed and cannot be modified"
                                        >
                                            <Lock className="w-4 h-4" />
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
