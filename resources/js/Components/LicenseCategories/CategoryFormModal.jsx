import { Plus, X, XCircle } from 'lucide-react';

export default function CategoryFormModal({
    show,
    editingCategory,
    data,
    setData,
    errors,
    processing,
    onClose,
    onSubmit,
    onAddTask,
    onRemoveTask,
    onUpdateTask,
}) {
    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 md:p-4">
            <div className="rounded-2xl bg-white/90 backdrop-blur-xl border-2 border-slate-300 shadow-2xl p-4 md:p-8 max-w-3xl w-full max-h-[95vh] md:max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">
                        {editingCategory ? '✏️ Edit License Category' : '➕ Add License Category'}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-all">
                        <XCircle className="w-5 h-5 text-slate-600" />
                    </button>
                </div>

                <form onSubmit={onSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2">
                            Category Letter <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            value={data.letter}
                            onChange={(e) => setData('letter', e.target.value)}
                            placeholder="e.g., B, A, C1"
                            maxLength={10}
                            disabled={!!editingCategory}
                            className={`w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold ${editingCategory ? 'opacity-60 cursor-not-allowed' : ''}`}
                            required
                        />
                        {errors.letter && <p className="mt-1 text-xs md:text-sm text-red-600 font-bold">{errors.letter}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2">
                            Category Name <span className="text-red-600">*</span>
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="e.g., Light Motor Vehicle"
                            maxLength={191}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                            required
                        />
                        {errors.name && <p className="mt-1 text-xs md:text-sm text-red-600 font-bold">{errors.name}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2">Description</label>
                        <textarea
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="Category description (optional)"
                            rows={3}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium resize-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2">Vehicle List</label>
                        <textarea
                            value={data.vehicle_list}
                            onChange={(e) => setData('vehicle_list', e.target.value)}
                            placeholder="Comma-separated list of vehicles (e.g., Car, Van, SUV)"
                            rows={3}
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-medium resize-none"
                        />
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <label className="block text-sm font-bold text-slate-900">Practical Tasks</label>
                            <button
                                type="button"
                                onClick={onAddTask}
                                className="inline-flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Add Task</span>
                            </button>
                        </div>

                        <div className="space-y-3">
                            {data.tasks?.length > 0 ? (
                                data.tasks.map((task, index) => (
                                    <div key={index} className="p-4 bg-white/50 border border-slate-300 rounded-lg flex items-start space-x-2">
                                        <div className="flex-1 space-y-2">
                                            <input
                                                type="text"
                                                value={task?.task_name || ''}
                                                onChange={(e) => onUpdateTask(index, 'task_name', e.target.value)}
                                                placeholder="Task Name (e.g., Hill Start, 3-point turn)"
                                                className={`w-full px-4 py-2 bg-white/70 border rounded-lg text-slate-900 font-bold ${
                                                    errors[`tasks.${index}.task_name`] ? 'border-red-500' : 'border-slate-400'
                                                }`}
                                                required={index === 0}
                                            />
                                            <input
                                                type="text"
                                                value={task?.description || ''}
                                                onChange={(e) => onUpdateTask(index, 'description', e.target.value)}
                                                placeholder="Task Description (optional)"
                                                className="w-full px-4 py-2 bg-white/70 border border-slate-400 rounded-lg text-slate-900 font-medium"
                                            />
                                        </div>
                                        {data.tasks.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => onRemoveTask(index)}
                                                className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg mt-1 flex-shrink-0"
                                                title="Remove Task"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                                    <p className="text-sm font-bold text-yellow-800">⚠️ At least one task is required.</p>
                                </div>
                            )}
                        </div>
                        {errors.tasks && typeof errors.tasks === 'string' && (
                            <p className="mt-2 text-sm font-bold text-red-700">{errors.tasks}</p>
                        )}
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-300">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-bold">
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold disabled:opacity-50"
                        >
                            {processing ? (editingCategory ? 'Updating...' : 'Saving...') : (editingCategory ? 'Update Category' : 'Save Category')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
