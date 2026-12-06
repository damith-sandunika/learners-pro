import { CheckCircle2, Lock } from 'lucide-react';

export default function SessionProgressTaskCard({
    task,
    isSelected,
    comment,
    onToggle,
    onCommentChange,
}) {
    const isAlreadyCompleted = task.is_completed || false;
    const completedBy = task.completed_by;
    const completedByAdmin = isAlreadyCompleted && completedBy && (
        completedBy?.is_saas_admin || completedBy?.is_manager
    );
    const canToggle = !isAlreadyCompleted || !completedByAdmin;

    const cardBorder = isSelected
        ? 'bg-green-50 border-green-300'
        : isAlreadyCompleted
            ? completedByAdmin ? 'bg-orange-50 border-orange-300' : 'bg-slate-50 border-slate-300'
            : 'bg-white border-slate-300';

    return (
        <div className={`p-4 rounded-lg border-2 transition-all ${cardBorder}`}>
            <div className="flex items-start space-x-3">
                <button
                    type="button"
                    onClick={() => canToggle && onToggle()}
                    disabled={!canToggle}
                    className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                        isSelected || isAlreadyCompleted
                            ? 'bg-green-600 border-green-600 text-white'
                            : 'border-slate-400 hover:border-green-600'
                    } ${!canToggle ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                >
                    {(isSelected || isAlreadyCompleted) && <CheckCircle2 className="w-4 h-4" />}
                </button>
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                            <h4 className="text-base font-bold text-slate-900">{task.task_name}</h4>
                            {task.description && <p className="text-sm font-medium text-slate-700 mt-1">{task.description}</p>}
                            {isAlreadyCompleted && completedBy && (
                                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <span className="text-xs font-bold text-slate-900 bg-green-100 px-2 py-1 rounded">Done ✅</span>
                                    <span className="text-xs font-semibold text-slate-900">Completed by: {completedBy.name || 'Instructor'}</span>
                                    {task.completed_at && (
                                        <span className="text-xs font-medium text-slate-700">
                                            on {new Date(task.completed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                        </span>
                                    )}
                                </div>
                            )}
                            {completedByAdmin && (
                                <p className="text-xs font-semibold text-orange-600 mt-2 bg-orange-50 px-2 py-1 rounded inline-block border border-orange-200">
                                    🔒 Locked – Completed by Administrator
                                </p>
                            )}
                            {task.instructor_notes && (
                                <p className="text-xs text-slate-700 mt-2 italic whitespace-pre-wrap">&quot;{task.instructor_notes}&quot;</p>
                            )}
                        </div>
                        {isAlreadyCompleted && !completedByAdmin && (
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold border border-green-300 shrink-0">
                                Already Completed
                            </span>
                        )}
                        {completedByAdmin && (
                            <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-bold border border-orange-300 flex items-center space-x-1 shrink-0">
                                <Lock className="w-3 h-3" />
                                <span>Locked</span>
                            </span>
                        )}
                    </div>

                    {(isSelected || (isAlreadyCompleted && !completedByAdmin)) && (
                        <div className="mt-3">
                            <label className="block text-sm font-bold text-slate-900 mb-2">Progress Notes</label>
                            <textarea
                                value={comment}
                                onChange={(e) => onCommentChange(e.target.value)}
                                disabled={completedByAdmin}
                                rows={2}
                                className="w-full px-3 py-2 bg-white border border-slate-400 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none disabled:bg-slate-100 disabled:cursor-not-allowed"
                                placeholder="Add progress notes for this task..."
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
