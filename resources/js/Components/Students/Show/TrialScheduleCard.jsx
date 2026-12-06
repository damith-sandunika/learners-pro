export default function TrialScheduleCard({
    student,
    isAdmin,
    trainingPeriod,
    data,
    setData,
    patch,
    formatDate,
    getCountdownDays,
    onOpenTrainingPeriodModal,
}) {
    const days = getCountdownDays(student.trial_date);

    return (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-3 md:p-4">
            <h3 className="text-sm font-bold text-slate-900 mb-3">🚗 Trial Information</h3>

            <div className="mb-4 flex items-center justify-between p-3 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-300 rounded-lg">
                <div>
                    <label className="block text-xs font-bold text-slate-900 mb-1">📚 Training Time Period</label>
                    <p className="text-sm font-bold text-indigo-700">
                        {trainingPeriod > 0 ? `${trainingPeriod} Days` : "Not Set"}
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={onOpenTrainingPeriodModal}
                        className="px-3 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm"
                    >
                        Set Training Period
                    </button>
                )}
            </div>

            {student.trial_date && (
                <div className="mb-4 p-3 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-300 rounded-lg flex items-center justify-between">
                    <div>
                        <label className="block text-xs font-bold text-slate-900 mb-1">📅 Trial Date</label>
                        <p className="text-sm font-bold text-indigo-700">{formatDate(student.trial_date)}</p>
                    </div>
                    <div className="text-right">
                        <label className="block text-xs font-bold text-slate-900 mb-1">⏰ Countdown</label>
                        {days === null ? (
                            <p className="text-sm font-bold text-slate-700">N/A</p>
                        ) : days < 0 ? (
                            <p className="text-sm font-bold text-green-700">Completed!</p>
                        ) : days === 0 ? (
                            <p className="text-sm font-bold text-orange-600 animate-pulse">Today!</p>
                        ) : (
                            <p className="text-sm font-bold text-indigo-700">{days} {days === 1 ? "Day" : "Days"}</p>
                        )}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-900 mb-1">Trial Date</label>
                    {isAdmin ? (
                        <div className="space-y-2">
                            {student.trial_status === "Passed" ? (
                                <div className="p-3 bg-green-50 border border-green-300 rounded-lg">
                                    <p className="text-xs font-bold text-green-700">✅ Trial Passed - Date is locked</p>
                                    <p className="text-sm font-bold text-slate-900 mt-1">
                                        {student.trial_date ? formatDate(student.trial_date) : "Not scheduled"}
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <input
                                        type="date"
                                        value={data.trial_date}
                                        onChange={(e) => setData("trial_date", e.target.value)}
                                        className="w-full px-3 py-1.5 text-xs bg-white border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    />
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            patch(route("students.update", student.id), { preserveScroll: true });
                                        }}
                                        className="px-3 py-1.5 mt-2 rounded-lg text-xs font-bold transition-all bg-indigo-600 hover:bg-indigo-700 text-white"
                                    >
                                        Update Date
                                    </button>
                                </>
                            )}
                        </div>
                    ) : (
                        <p className="text-sm font-bold text-slate-900">
                            {student.trial_date ? formatDate(student.trial_date) : "Not scheduled"}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
