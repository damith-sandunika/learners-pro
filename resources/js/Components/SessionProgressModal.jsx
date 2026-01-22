/**
 * Session Progress Modal
 *
 * Modal for instructors to update student progress during a session.
 * - Theory sessions: show all exam_tasks (Theory Lessons), save to student_exam_task_completions.
 * - Practical sessions: show category tabs with category-specific practical tasks.
 *
 * @package Resources\JS\Components
 */

import { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { X, CheckCircle2, Clock, Save, Lock } from 'lucide-react';

export default function SessionProgressModal({ session, isOpen, onClose, onSave }) {
    const [selectedTasks, setSelectedTasks] = useState([]); // Format: { taskId, categoryId }
    const [selectedExamTasks, setSelectedExamTasks] = useState([]);
    const [comments, setComments] = useState({}); // Key: taskId
    const [activeCategoryTab, setActiveCategoryTab] = useState(null);
    const [saving, setSaving] = useState(false);

    const { props } = usePage();
    const errors = props?.errors || {};
    const isTheory = (session?.session_type || '').toString().toLowerCase() === 'theory';
    const categoriesWithTasks = session?.categories_with_tasks || [];

    // Initialize active category tab for Practical sessions
    useEffect(() => {
        if (isOpen && !isTheory && categoriesWithTasks.length > 0 && !activeCategoryTab) {
            setActiveCategoryTab(categoriesWithTasks[0].id);
        }
    }, [isOpen, isTheory, categoriesWithTasks, activeCategoryTab]);

    // Reset state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setSelectedTasks([]);
            setSelectedExamTasks([]);
            setComments({});
            setActiveCategoryTab(null);
        }
    }, [isOpen]);

    // Get tasks for the active category (Practical) or all exam tasks (Theory)
    const getTasks = () => {
        if (isTheory) {
            return session?.exam_tasks || [];
        }
        if (!activeCategoryTab) {
            return [];
        }
        const activeCategory = categoriesWithTasks.find(c => c.id === activeCategoryTab);
        return activeCategory?.tasks || [];
    };

    const tasks = getTasks();

    const handleTaskToggle = (taskId, categoryId = null) => {
        if (isTheory) {
            if (selectedExamTasks.includes(taskId)) {
                setSelectedExamTasks(selectedExamTasks.filter((id) => id !== taskId));
            } else {
                setSelectedExamTasks([...selectedExamTasks, taskId]);
            }
        } else {
            const taskKey = `${taskId}_${categoryId}`;
            if (selectedTasks.some(t => t.taskId === taskId && t.categoryId === categoryId)) {
                setSelectedTasks(selectedTasks.filter(t => !(t.taskId === taskId && t.categoryId === categoryId)));
            } else {
                setSelectedTasks([...selectedTasks, { taskId, categoryId }]);
            }
        }
    };

    const handleCommentChange = (taskId, comment) => {
        setComments((prev) => ({ ...prev, [taskId]: comment }));
    };

    const isTaskSelected = (taskId, categoryId = null) => {
        if (isTheory) {
            return selectedExamTasks.includes(taskId);
        }
        return selectedTasks.some(t => t.taskId === taskId && t.categoryId === categoryId);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setSaving(true);

        const done = () => {
            setSaving(false);
            if (onSave) {
                onSave();
            } else {
                // Fallback: reload if onSave not provided
                router.reload({ only: ['todaySessions', 'upcomingSessions'] });
            }
            onClose();
        };

        if (isTheory) {
            const completed_exam_tasks = selectedExamTasks.map((examTaskId) => ({
                exam_task_id: examTaskId,
                comment: comments[examTaskId] || '',
            }));
            router.post(route('sessions.update-progress', session.id), {
                completed_exam_tasks: completed_exam_tasks.length > 0 ? completed_exam_tasks : null,
                rating: 5,
            }, {
                preserveScroll: false,
                onSuccess: () => {
                    setSelectedExamTasks([]);
                    setComments({});
                    done();
                },
                onError: () => setSaving(false),
                onFinish: () => setSaving(false),
            });
        } else {
            const completedTasks = selectedTasks.map(({ taskId, categoryId }) => ({
                task_id: taskId,
                license_category_id: categoryId,
                comment: comments[taskId] || '',
            }));
            router.post(route('sessions.update-progress', session.id), {
                completed_tasks: completedTasks.length > 0 ? completedTasks : null,
                rating: 5,
            }, {
                preserveScroll: false,
                onSuccess: () => {
                    setSelectedTasks([]);
                    setComments({});
                    done();
                },
                onError: () => setSaving(false),
                onFinish: () => setSaving(false),
            });
        }
    };

    if (!isOpen || !session) return null;

    const sectionTitle = isTheory ? 'Theory Lessons' : 'Practical Tasks';
    const selectedCount = isTheory ? selectedExamTasks.length : selectedTasks.length;
    const hasSelection = selectedCount > 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-white/40 shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                {/* Header - Light Glass, High-Contrast Dark Text */}
                <div className="flex items-center justify-between p-6 border-b border-white/40 bg-white/60 backdrop-blur-xl">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Update Session Progress</h2>
                        <p className="text-sm font-semibold text-slate-900 mt-1">
                            {session.student?.full_name} • {session.student?.license_category}
                            {isTheory && <span className="ml-2 text-indigo-600">(Theory)</span>}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/50 transition-colors"
                    >
                        <X className="w-6 h-6 text-slate-900" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6">
                    {/* Session Info - Light Glass */}
                    <div className="mb-6 p-4 bg-white/60 backdrop-blur border border-slate-200 rounded-lg">
                        <div className="flex items-center flex-wrap gap-4 text-slate-900">
                            <div>
                                <p className="text-sm font-medium text-slate-700">Session Time</p>
                                <p className="text-lg font-bold text-slate-900">
                                    {session.start_time} – {session.end_time}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-700">Vehicle</p>
                                <p className="text-lg font-bold text-slate-900">
                                    {session.vehicle?.vehicle_number || 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Category Tabs (Practical Sessions Only) */}
                    {!isTheory && categoriesWithTasks.length > 0 && (
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">License Categories</h3>
                            <div className="flex flex-wrap gap-2 border-b border-slate-300 pb-2">
                                {categoriesWithTasks.map((category) => {
                                    const categoryTasks = category.tasks || [];
                                    const completedCount = categoryTasks.filter(t => t.is_completed).length;
                                    const totalCount = categoryTasks.length;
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
                                                ({completedCount}/{totalCount})
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Tasks Section */}
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">{sectionTitle}</h3>

                        {tasks.length > 0 ? (
                            <div className="space-y-3">
                                {tasks.map((task) => {
                                    const taskId = task.id;
                                    const categoryId = activeCategoryTab;
                                    const isSelected = isTaskSelected(taskId, categoryId);
                                    const isAlreadyCompleted = task.is_completed || false;
                                    const completedBy = task.completed_by;
                                    const completedByAdmin = isAlreadyCompleted && completedBy && (
                                        completedBy?.is_super_admin || completedBy?.is_branch_manager
                                    );
                                    const canToggle = !isAlreadyCompleted || !completedByAdmin;

                                    return (
                                        <div
                                            key={taskId}
                                            className={`p-4 rounded-lg border-2 transition-all ${
                                                isSelected
                                                    ? 'bg-green-50 border-green-300'
                                                    : isAlreadyCompleted
                                                    ? completedByAdmin
                                                        ? 'bg-orange-50 border-orange-300'
                                                        : 'bg-slate-50 border-slate-300'
                                                    : 'bg-white border-slate-300'
                                            }`}
                                        >
                                            <div className="flex items-start space-x-3">
                                                <button
                                                    type="button"
                                                    onClick={() => canToggle && handleTaskToggle(taskId, categoryId)}
                                                    disabled={!canToggle}
                                                    className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                                                        isSelected || isAlreadyCompleted
                                                            ? 'bg-green-600 border-green-600 text-white'
                                                            : 'border-slate-400 hover:border-green-600'
                                                    } ${!canToggle ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                                                >
                                                    {(isSelected || isAlreadyCompleted) && (
                                                        <CheckCircle2 className="w-4 h-4" />
                                                    )}
                                                </button>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="text-base font-bold text-slate-900">
                                                                {task.task_name}
                                                            </h4>
                                                            {task.description && (
                                                                <p className="text-sm font-medium text-slate-700 mt-1">
                                                                    {task.description}
                                                                </p>
                                                            )}
                                                            {isAlreadyCompleted && completedBy && (
                                                                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                                                                    <span className="text-xs font-bold text-slate-900 bg-green-100 px-2 py-1 rounded">
                                                                        Done ✅
                                                                    </span>
                                                                    <span className="text-xs font-semibold text-slate-900">
                                                                        Completed by: {completedBy.name || 'Instructor'}
                                                                    </span>
                                                                    {task.completed_at && (
                                                                        <span className="text-xs font-medium text-slate-700">
                                                                            on{' '}
                                                                            {new Date(task.completed_at).toLocaleDateString(
                                                                                'en-US',
                                                                                {
                                                                                    year: 'numeric',
                                                                                    month: 'long',
                                                                                    day: 'numeric',
                                                                                }
                                                                            )}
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
                                                                <p className="text-xs text-slate-700 mt-2 italic whitespace-pre-wrap">
                                                                    &quot;{task.instructor_notes}&quot;
                                                                </p>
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
                                                            <label className="block text-sm font-bold text-slate-900 mb-2">
                                                                Progress Notes
                                                            </label>
                                                            <textarea
                                                                value={comments[taskId] || ''}
                                                                onChange={(e) => handleCommentChange(taskId, e.target.value)}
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
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-8 bg-white/60 rounded-lg border border-slate-200">
                                <p className="font-medium text-slate-900">
                                    {isTheory
                                        ? 'No theory lessons defined.'
                                        : activeCategoryTab
                                        ? 'No practical tasks defined for this license category.'
                                        : 'Please select a license category to view tasks.'}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end space-x-4 border-t border-white/40 pt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-bold transition-all border border-white/40"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                            <Save className="w-4 h-4" />
                            <span>
                                {saving
                                    ? 'Saving...'
                                    : hasSelection
                                    ? `Save Progress (${selectedCount})`
                                    : 'Save (No Tasks Selected)'}
                            </span>
                        </button>
                    </div>

                    {(errors.completed_tasks || errors.completed_exam_tasks) && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-300 rounded-lg">
                            <p className="text-sm font-bold text-red-800">
                                {errors.completed_tasks || errors.completed_exam_tasks}
                            </p>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}
