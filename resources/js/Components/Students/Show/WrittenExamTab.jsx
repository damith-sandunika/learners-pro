import { router } from "@inertiajs/react";
import { AlertTriangle, BookOpen, CheckCircle2, Clock } from "lucide-react";

export default function WrittenExamTab({
    student,
    user,
    isAdmin,
    isInstructor,
    examTasks,
    resultLogs = [],
    data,
    setData,
    patch,
    formatDate,
    getCountdownDays,
}) {
    const days = getCountdownDays(student.exam_scheduled_date);
    const examFailLogs = resultLogs.filter((l) => l.module === "exam_results" && l.action === "failed");
    const failedAttempts = (student.exam_attempts || []).filter((a) => a.status === "Failed");

    return (
        <div className="space-y-6">
            {(examFailLogs.length > 0 || failedAttempts.length > 0) && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 shadow-xs space-y-2.5">
                    <div className="flex items-center gap-2 text-rose-800">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <h3 className="text-xs sm:text-sm font-black">Written Exam Failure History</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {examFailLogs.length > 0
                            ? examFailLogs.map((log) => {
                                  const details = log.new_values || {};
                                  return (
                                      <div key={log.id} className="bg-white rounded-xl border border-rose-200 px-3.5 py-2.5 text-xs flex flex-col gap-1">
                                          <div className="flex items-center justify-between gap-2">
                                              <span className="font-extrabold text-rose-700">
                                                  Written Exam{details.attempt ? ` (Attempt #${details.attempt})` : ""}
                                              </span>
                                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">Failed</span>
                                          </div>
                                          <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-3">
                                              <span>Date: <strong className="text-slate-900">{formatDate(details.date || log.created_at)}</strong></span>
                                              <span>Recorded by: <strong className="text-slate-900">{log.user?.name || details.recorded_by || "System"}</strong></span>
                                          </div>
                                      </div>
                                  );
                              })
                            : failedAttempts.map((att) => (
                                  <div key={`att-${att.id}`} className="bg-white rounded-xl border border-rose-200 px-3.5 py-2.5 text-xs flex flex-col gap-1">
                                      <span className="font-extrabold text-rose-700">Written Exam (Attempt #{att.attempt_number})</span>
                                      <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-3">
                                          <span>Date: <strong className="text-slate-900">{formatDate(att.exam_date)}</strong></span>
                                          {att.notes && <span>{att.notes}</span>}
                                      </div>
                                  </div>
                              ))}
                    </div>
                </div>
            )}
            {isAdmin && student.exam_status !== "Passed" && (
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-3 md:p-4">
                    <h3 className="text-sm font-bold text-slate-900 mb-2">📅 Schedule Exam Date</h3>
                    {!student.exam_scheduled_date ? (
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                            <input
                                type="date"
                                value={data.exam_scheduled_date || ""}
                                onChange={(e) => setData("exam_scheduled_date", e.target.value)}
                                className="w-full sm:w-auto px-3 py-1.5 text-xs bg-white border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                            />
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    if (data.exam_scheduled_date) {
                                        patch(route("students.update", student.id), { preserveScroll: true });
                                    }
                                }}
                                disabled={!data.exam_scheduled_date}
                                className="w-full sm:w-auto px-3 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50"
                            >
                                Save Exam Date
                            </button>
                        </div>
                    ) : (
                        <div className="p-3 bg-indigo-50 border-2 border-indigo-300 rounded-lg flex items-center justify-between">
                            <p className="text-sm font-bold text-slate-900">Exam Scheduled:</p>
                            <p className="text-sm font-bold text-indigo-700">{formatDate(student.exam_scheduled_date)}</p>
                        </div>
                    )}
                </div>
            )}

            {examTasks && examTasks.length > 0 && (student.exam_scheduled_date || isAdmin || isInstructor) && (
                <div className="rounded-2xl bg-white border border-slate-300 shadow-sm p-3 md:p-4">
                    <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center space-x-2">
                        <BookOpen className="w-4 h-4 text-indigo-600" />
                        <span>Theory/Exam Lessons</span>
                    </h3>
                    <div className="space-y-3">
                        {examTasks.map((task) => {
                            const isCompleted = task.is_completed || false;
                            const completedBy = task.completed_by;
                            const canToggle = isAdmin || user?.role === "instructor";
                            const completedByAdmin = isCompleted && completedBy && (completedBy.is_super_admin || completedBy.is_branch_manager);
                            const isLocked = isCompleted && isInstructor && !isAdmin && completedByAdmin;
                            const showToggle = canToggle && (isAdmin || !isLocked);

                            return (
                                <div
                                    key={task.id}
                                    className={`p-2 rounded-lg border transition-all ${isCompleted ? "bg-green-50 border-green-500" : "bg-white/50 border-slate-300"}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2 flex-1 min-w-0">
                                            <div className={`flex-shrink-0 ${isCompleted ? "text-green-600" : "text-slate-400"}`}>
                                                {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className={`text-xs font-bold ${isCompleted ? "text-green-900" : "text-slate-900"}`}>
                                                    {task.task_name}
                                                </h4>
                                                {isCompleted && completedBy && (
                                                    <p className="text-xs font-semibold text-slate-900 leading-relaxed mt-2">
                                                        Done ✅ (Completed by:{" "}
                                                        {completedBy.role === "instructor"
                                                            ? `Instructor ${completedBy.name || "Instructor"}`
                                                            : completedBy.name || "User"}
                                                        {task.completed_at && ` on ${formatDate(task.completed_at)}`})
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                                            {showToggle ? (
                                                <button
                                                    onClick={() => {
                                                        if (task.student_exam_task_id) {
                                                            router.patch(route("student-exam-tasks.update", task.student_exam_task_id), { is_completed: !isCompleted }, { preserveScroll: true });
                                                        } else {
                                                            router.post(route("student-exam-tasks.store", student.id), { exam_task_id: task.id, is_completed: !isCompleted }, { preserveScroll: true });
                                                        }
                                                    }}
                                                    className={`p-1.5 rounded-lg transition-all shadow-sm ${
                                                        isCompleted ? "bg-yellow-100 hover:bg-yellow-200 text-yellow-700" : "bg-green-100 hover:bg-green-200 text-green-700"
                                                    }`}
                                                    title={isCompleted ? "Mark as Pending" : "Mark as Done"}
                                                >
                                                    {isCompleted ? <Clock className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                                                </button>
                                            ) : (
                                                <span className={`text-xs font-bold px-2 py-1 rounded-md ${isCompleted ? "text-green-700 bg-green-50" : "text-slate-900 bg-slate-50"}`}>
                                                    {isCompleted ? "Done ✅" : "Pending"}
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

            {student.exam_scheduled_date && student.exam_status !== "Passed" && isAdmin && (
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-3 md:p-4">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">📅 Exam Countdown</h3>
                    <div className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-300 rounded-lg flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                        <div>
                            <label className="block text-xs font-bold text-slate-900 mb-1">Exam Date</label>
                            <p className="text-sm font-bold text-indigo-700">{formatDate(student.exam_scheduled_date)}</p>
                        </div>
                        <div className="text-left md:text-right">
                            <label className="block text-xs font-bold text-slate-900 mb-1">⏰ Time Remaining</label>
                            {days === null ? (
                                <p className="text-sm font-bold text-slate-900">N/A</p>
                            ) : days < 0 ? (
                                <p className="text-sm font-bold text-red-700">Past Due</p>
                            ) : days === 0 ? (
                                <p className="text-sm font-bold text-orange-700 animate-pulse">Today!</p>
                            ) : (
                                <p className="text-sm font-bold text-indigo-700">{days} {days === 1 ? "Day" : "Days"}</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {isAdmin && student.exam_status !== "Passed" && (
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-3 md:p-4">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">Exam Status</h3>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <button
                            onClick={() => router.patch(route("students.update", student.id), { exam_status: "Passed" }, { preserveScroll: true })}
                            className="flex-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-green-100 hover:bg-green-200 text-green-800 border border-green-300"
                        >
                            ✅ Pass
                        </button>
                        <button
                            onClick={() => router.patch(route("students.update", student.id), { exam_status: "Failed" }, { preserveScroll: true })}
                            className="flex-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-red-100 hover:bg-red-200 text-red-800 border border-red-300"
                        >
                            ❌ Fail
                        </button>
                    </div>
                </div>
            )}

            {student.exam_status === "Passed" && isAdmin && (
                <div className="rounded-2xl bg-green-50 border border-green-300 shadow-sm p-3 md:p-4">
                    <h3 className="text-sm font-bold text-slate-900 mb-1">✅ Exam Status: Passed</h3>
                    <p className="text-xs font-bold text-slate-700">Student has successfully passed the Written Exam.</p>
                </div>
            )}
        </div>
    );
}
