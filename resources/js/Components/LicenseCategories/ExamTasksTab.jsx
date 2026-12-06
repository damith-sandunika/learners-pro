import { router, useForm } from '@inertiajs/react';
import { BookOpen, Edit, Trash2, XCircle } from 'lucide-react';

export default function ExamTasksTab({
    examTasks,
    editingExamTask,
    setEditingExamTask,
    showTaskModal,
    setShowTaskModal,
}) {
    const { data, setData, post, put, delete: deleteMethod, processing, errors, reset } = useForm({
        task_name: '',
        description: '',
        order: examTasks.length > 0 ? Math.max(...examTasks.map((t) => t.order || 0)) + 1 : 0,
    });

    const handleEdit = (task) => {
        setEditingExamTask(task);
        setData({ task_name: task.task_name || '', description: task.description || '', order: task.order || 0 });
        setShowTaskModal(true);
    };

    const handleCloseModal = () => {
        setShowTaskModal(false);
        setEditingExamTask(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const opts = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setEditingExamTask(null);
                setShowTaskModal(false);
                router.reload({ only: ['examTasks'] });
            },
        };
        if (editingExamTask) {
            put(route('exam-tasks.update', editingExamTask.id), opts);
        } else {
            post(route('exam-tasks.store'), opts);
        }
    };

    const handleDelete = (taskId) => {
        if (confirm('Are you sure you want to delete this exam task?')) {
            deleteMethod(route('exam-tasks.destroy', taskId), {
                preserveScroll: true,
                onSuccess: () => router.reload({ only: ['examTasks'] }),
            });
        }
    };

    return (
        <>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6 mb-6">
                <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Theory Lessons / Exam Tasks</h4>
                {examTasks?.length > 0 ? (
                    <div className="space-y-2">
                        {examTasks.map((task) => (
                            <div key={task.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100">
                                <div className="flex-1">
                                    <p className="text-sm font-bold text-slate-900">{task.task_name}</p>
                                    {task.description && <p className="text-xs text-slate-500 mt-1">{task.description}</p>}
                                </div>
                                <div className="flex items-center space-x-2">
                                    <button onClick={() => handleEdit(task)} className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg" title="Edit">
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(task.id)} className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg" title="Delete">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                        <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                        <h3 className="text-base font-bold text-slate-900 mb-1">No Exam Tasks Yet</h3>
                        <p className="text-slate-500 text-sm font-medium">Click "Add New Exam Task" above to get started.</p>
                    </div>
                )}
            </div>

            {showTaskModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 w-full max-w-md">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-black text-slate-900">
                                {editingExamTask ? '✏️ Edit Exam Task' : '➕ Add New Exam Task'}
                            </h3>
                            <button onClick={handleCloseModal} className="p-2 hover:bg-slate-100 rounded-lg">
                                <XCircle className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">
                                    Task Name (Lesson Title) <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.task_name}
                                    onChange={(e) => setData('task_name', e.target.value)}
                                    placeholder="e.g., Road Signs, Traffic Rules"
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-slate-900 font-medium"
                                    autoFocus
                                    required
                                />
                                {errors.task_name && <p className="mt-1 text-xs text-red-600 font-bold">{errors.task_name}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                                <textarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Optional description of the lesson"
                                    rows={3}
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-slate-900 font-medium resize-none"
                                />
                            </div>

                            <div className="flex items-center justify-end space-x-3 pt-2">
                                <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold">
                                    Cancel
                                </button>
                                <button type="submit" disabled={processing} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold disabled:opacity-50">
                                    {processing ? 'Saving...' : editingExamTask ? 'Update Task' : 'Add Task'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
