import { router } from "@inertiajs/react";

export default function TrainingPeriodModal({
    studentId,
    trainingPeriodData,
    setTrainingPeriodData,
    patchTrainingPeriod,
    trainingPeriodProcessing,
    trainingPeriodErrors,
    onClose,
}) {
    const handleSubmit = (e) => {
        e.preventDefault();
        patchTrainingPeriod(route("students.update", studentId), {
            preserveScroll: true,
            onSuccess: () => {
                onClose();
                router.reload({
                    only: ["student"],
                    onSuccess: () => window.location.reload(),
                });
            },
        });
    };

    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white/80 backdrop-blur-3xl p-8 rounded-[2rem] shadow-2xl w-full max-w-md border border-white/40">
                <h2 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900 mb-6">
                    Set Training Time Period
                </h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="training_time_period" className="block text-sm font-bold text-slate-900 mb-2">
                            Training Time Period (Days)
                        </label>
                        <input
                            type="number"
                            id="training_time_period"
                            min="0"
                            value={trainingPeriodData.training_time_period}
                            onChange={(e) => setTrainingPeriodData("training_time_period", parseInt(e.target.value, 10) || 0)}
                            className="w-full px-4 py-2 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                        {trainingPeriodErrors.training_time_period && (
                            <p className="mt-1 text-sm text-red-600">{trainingPeriodErrors.training_time_period}</p>
                        )}
                        <p className="mt-2 text-xs font-semibold text-slate-700">
                            Enter the number of training days required before scheduling the trial.
                        </p>
                    </div>
                    <div className="flex items-center justify-end space-x-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-slate-900 rounded-lg font-bold transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={trainingPeriodProcessing}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50"
                        >
                            {trainingPeriodProcessing ? "Saving..." : "Save"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
