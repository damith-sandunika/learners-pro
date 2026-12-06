import { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { X, Save } from 'lucide-react';
import SessionProgressTaskCard from '@/Components/Sessions/SessionProgressTaskCard';

export default function SessionProgressModal({ session, isOpen, onClose, onSave }) {
    const [selectedTasks, setSelectedTasks] = useState([]);
    const [selectedExamTasks, setSelectedExamTasks] = useState([]);
    const [comments, setComments] = useState({});
    const [activeCategoryTab, setActiveCategoryTab] = useState(null);
    const [saving, setSaving] = useState(false);

    const { props } = usePage();
    const errors = props?.errors || {};
    const isTheory = (session?.session_type || '').toString().toLowerCase() === 'theory';
    const categoriesWithTasks = session?.categories_with_tasks || [];

    useEffect(() => {
        if (isOpen && !isTheory && categoriesWithTasks.length > 0 && !activeCategoryTab) {
            setActiveCategoryTab(categoriesWithTasks[0].id);
        }
    }, [isOpen, isTheory, categoriesWithTasks, activeCategoryTab]);

    useEffect(() => {
        if (!isOpen) {
            setSelectedTasks([]);
            setSelectedExamTasks([]);
            setComments({});
            setActiveCategoryTab(null);
        }
    }, [isOpen]);

    const tasks = isTheory
        ? (session?.exam_tasks || [])
        : (categoriesWithTasks.find(c => c.id === activeCategoryTab)?.tasks || []);

    const handleTaskToggle = (taskId, categoryId = null) => {
        if (isTheory) {
            setSelectedExamTasks(
                selectedExamTasks.includes(taskId)
                    ? selectedExamTasks.filter((id) => id !== taskId)
                    : [...selectedExamTasks, taskId]
            );
        } else {
            const exists = selectedTasks.some(t => t.taskId === taskId && t.categoryId === categoryId);
            setSelectedTasks(
                exists
                    ? selectedTasks.filter(t => !(t.taskId === taskId && t.categoryId === categoryId))
                    : [...selectedTasks, { taskId, categoryId }]
            );
        }
    };

    const isTaskSelected = (taskId, categoryId = null) =>
        isTheory
            ? selectedExamTasks.includes(taskId)
            : selectedTasks.some(t => t.taskId === taskId && t.categoryId === categoryId);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSaving(true);

        const done = () => {
            setSaving(false);
            if (onSave) onSave();
            else router.reload({ only: ['todaySessions', 'upcomingSessions'] });
            onClose();
        };

        const payload = isTheory
            ? {
                completed_exam_tasks: selectedExamTasks.length > 0
                    ? selectedExamTasks.map((examTaskId) => ({ exam_task_id: examTaskId, comment: comments[examTaskId] || '' }))
                    : null,
                rating: 5,
            }
            : {
                completed_tasks: selectedTasks.length > 0
                    ? selectedTasks.map(({ taskId, categoryId }) => ({ task_id: taskId, license_category_id: categoryId, comment: comments[taskId] || '' }))
                    : null,
                rating: 5,
            };

        router.post(route('sessions.update-progress', session.id), payload, {
            preserveScroll: false,
            onSuccess: () => {
                setSelectedTasks([]);
                setSelectedExamTasks([]);
                setComments({});
                done();
            },
            onError: () => setSaving(false),
            onFinish: () => setSaving(false),
        });
    };

    if (!isOpen || !session) return null;

    const sectionTitle = isTheory ? 'Theory Lessons' : 'Practical Tasks';
    const selectedCount = isTheory ? selectedExamTasks.length : selectedTasks.length;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-white/40 shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-white/40 bg-white/60 backdrop-blur-xl">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Update Session Progress</h2>
                        <p className="text-sm font-semibold text-slate-900 mt-1">
                            {session.student?.full_name} • {session.student?.license_category}
                            {isTheory && <span className="ml-2 text-indigo-600">(Theory)</span>}
                        </p>
                    </div>
                    <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-white/50 transition-colors">
                        <X className="w-6 h-6 text-slate-900" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    <div className="mb-6 p-4 bg-white/60 backdrop-blur border border-slate-200 rounded-lg">
                        <div className="flex items-center flex-wrap gap-4 text-slate-900">
                            <div>
                                <p className="text-sm font-medium text-slate-700">Session Time</p>
                                <p className="text-lg font-bold text-slate-900">{session.start_time} – {session.end_time}</p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-700">Vehicle</p>
                                <p className="text-lg font-bold text-slate-900">{session.vehicle?.vehicle_number || 'N/A'}</p>
                            </div>
                        </div>
                    </div>

                    {!isTheory && categoriesWithTasks.length > 0 && (
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">License Categories</h3>
                            <div className="flex flex-wrap gap-2 border-b border-slate-300 pb-2">
                                {categoriesWithTasks.map((category) => {
                                    const categoryTasks = category.tasks || [];
                                    const completedCount = categoryTasks.filter(t => t.is_completed).length;
                                    const isActive = activeCategoryTab === category.id;
                                    return (
                                        <button
                                            key={category.id}
                                            type="button"
                                            onClick={() => setActiveCategoryTab(category.id)}
                                            className={`px-4 py-2 rounded-lg font-bold text-sm md:text-base transition-all flex items-center space-x-2 ${
                                                isActive
                                                    ? 'bg-indigo-100/80 backdrop-blur-xl border-2 border-indigo-500 text-slate-900 shadow-md'
                                                    : 'bg-white/50 backdrop-blur-sm border border-slate-300 text-slate-900 hover:bg-white/70'
                                            }`}
                                        >
                                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-lg shadow-lg">
                                                {category.letter}
                                            </span>
                                            <span className="text-xs md:text-sm font-bold text-slate-900">
                                                ({completedCount}/{categoryTasks.length})
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">{sectionTitle}</h3>
                        {tasks.length > 0 ? (
                            <div className="space-y-3">
                                {tasks.map((task) => (
                                    <SessionProgressTaskCard
                                        key={task.id}
                                        task={task}
                                        isSelected={isTaskSelected(task.id, activeCategoryTab)}
                                        comment={comments[task.id] || ''}
                                        onToggle={() => handleTaskToggle(task.id, activeCategoryTab)}
                                        onCommentChange={(val) => setComments((prev) => ({ ...prev, [task.id]: val }))}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 bg-white/60 rounded-lg border border-slate-200">
                                <p className="font-medium text-slate-900">
                                    {isTheory ? 'No theory lessons defined.' : activeCategoryTab ? 'No practical tasks defined for this license category.' : 'Please select a license category to view tasks.'}
                                </p>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center justify-end space-x-4 border-t border-white/40 pt-6">
                        <button type="button" onClick={onClose} className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-bold transition-all border border-white/40">Cancel</button>
                        <button type="submit" disabled={saving} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2">
                            <Save className="w-4 h-4" />
                            <span>{saving ? 'Saving...' : selectedCount > 0 ? `Save Progress (${selectedCount})` : 'Save (No Tasks Selected)'}</span>
                        </button>
                    </div>
                    {(errors.completed_tasks || errors.completed_exam_tasks) && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-300 rounded-lg">
                            <p className="text-sm font-bold text-red-800">{errors.completed_tasks || errors.completed_exam_tasks}</p>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}
