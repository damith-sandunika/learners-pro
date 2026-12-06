import { BookOpen, Calendar, Car, CheckCircle2, Clock } from "lucide-react";
import TrialCategoryTasksList from "./TrialCategoryTasksList";

export default function TrainingTab({
    student,
    user,
    isAdmin,
    trainingPeriod,
    onOpenTrainingPeriodModal,
    categoriesWithTasks = [],
    activeCategoryTab,
    setActiveCategoryTab,
    displayTasks = [],
    onTaskToggle,
    formatDate,
}) {
    const hasCategories = categoriesWithTasks && categoriesWithTasks.length > 0;
    const activeCategory = (categoriesWithTasks || []).find((c) => c.id === activeCategoryTab);
    const practicalSessions = (student.practical_sessions || []).filter(
        (s) => (s.session_type || "Practical") === "Practical"
    );

    return (
        <div className="space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-500">Training Time Period</p>
                        <p className="text-sm font-black text-slate-900">
                            {trainingPeriod > 0 ? `${trainingPeriod} Days` : "Not Set"}
                        </p>
                    </div>
                </div>
                {isAdmin && (
                    <button
                        type="button"
                        onClick={onOpenTrainingPeriodModal}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs"
                    >
                        {trainingPeriod > 0 ? "Update Training Period" : "Set Training Period"}
                    </button>
                )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-5">
                <h3 className="text-sm font-black text-slate-900 mb-4">✅ Practical Training Tasks by Category</h3>

                {hasCategories ? (
                    <>
                        <div className="flex flex-wrap gap-2 mb-5 border-b border-slate-200 pb-3">
                            {categoriesWithTasks.map((category) => {
                                const tasks = category.tasks || [];
                                const completed = tasks.filter((t) => t.is_completed).length;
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
                                        <span className="text-slate-500">({completed}/{tasks.length})</span>
                                    </button>
                                );
                            })}
                        </div>

                        {activeCategory && (
                            <TrialCategoryTasksList
                                categoryTasks={activeCategory.tasks || []}
                                user={user}
                                isAdmin={isAdmin}
                                formatDate={formatDate}
                                onTaskToggle={onTaskToggle}
                            />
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
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <div>
                        <h3 className="text-sm font-black text-slate-900">Training Sessions Attended</h3>
                        <p className="text-xs text-slate-500">Practical driving dates, vehicles &amp; instructors</p>
                    </div>
                </div>
                {practicalSessions.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 text-xs">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Date &amp; Time</th>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Vehicle</th>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Instructor</th>
                                    <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Attendance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {practicalSessions.map((s) => (
                                    <tr key={s.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3 font-semibold text-slate-900">
                                            {formatDate(s.session_date)}
                                            <div className="text-[11px] text-slate-500">{s.start_time} - {s.end_time}</div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-700 font-semibold">
                                            <span className="inline-flex items-center gap-1">
                                                <Car className="w-3.5 h-3.5 text-slate-400" />
                                                {s.vehicle?.vehicle_number || "—"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-600">{s.instructor?.name || "—"}</td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                s.is_present
                                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                    : "bg-slate-100 text-slate-700"
                                            }`}>
                                                {s.is_present ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                {s.is_present ? "Present" : s.status || "Scheduled"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="py-10 text-center text-xs text-slate-500">
                        No practical training sessions recorded yet.
                    </div>
                )}
            </div>
        </div>
    );
}
