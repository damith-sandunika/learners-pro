/**
 * Session Progress Modal
 * 
 * Modal for instructors to update student progress during a session.
 * Shows category tasks and allows marking them as done with comments.
 * 
 * @package Resources\JS\Components
 */

import { useState, useEffect } from 'react';
import { useForm, router } from '@inertiajs/react';
import { X, CheckCircle2, Clock, MessageSquare, Save, Lock } from 'lucide-react';

export default function SessionProgressModal({ session, isOpen, onClose, onSave }) {
    const [selectedTasks, setSelectedTasks] = useState([]);
    const [comments, setComments] = useState({});
    const [studentTasks, setStudentTasks] = useState([]);

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: session?.student_id || null,
        session_id: session?.id || null,
        completed_tasks: [],
        comments: {},
    });

    // Load student tasks when modal opens
    useEffect(() => {
        if (isOpen && session?.student?.tasks) {
            setStudentTasks(session.student.tasks || []);
        }
    }, [isOpen, session]);

    if (!isOpen || !session) return null;

    /**
     * Handle task selection
     */
    const handleTaskToggle = (taskId) => {
        if (selectedTasks.includes(taskId)) {
            setSelectedTasks(selectedTasks.filter(id => id !== taskId));
        } else {
            setSelectedTasks([...selectedTasks, taskId]);
        }
    };

    /**
     * Handle comment change
     */
    const handleCommentChange = (taskId, comment) => {
        setComments({
            ...comments,
            [taskId]: comment,
        });
    };

    /**
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Prepare completed tasks with comments (can be empty)
        const completedTasks = selectedTasks.map(taskId => ({
            task_id: taskId,
            comment: comments[taskId] || '',
        }));

        post(route('sessions.update-progress', session.id), {
            completed_tasks: completedTasks.length > 0 ? completedTasks : null, // Send null if empty
            rating: 5, // Default rating, can be enhanced later
        }, {
            preserveScroll: false, // Allow scroll reset to ensure UI updates
            onSuccess: () => {
                setSelectedTasks([]);
                setComments({});
                // Reload page data to sync task completions across all views
                if (onSave) onSave();
                // Reload current page to sync task completions across Admin/Student/Instructor views
                router.reload({
                    only: ['todaySessions', 'session', 'student'], // Reload session and student data
                });
                onClose();
            },
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl border border-white/40 shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/40 bg-white/60 backdrop-blur-xl">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Update Session Progress</h2>
                        <p className="text-sm text-slate-700 mt-1">
                            {session.student?.full_name} • {session.student?.license_category}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/50 transition-colors"
                    >
                        <X className="w-6 h-6 text-slate-900" />
                    </button>
                </div>

                {/* Content */}
                <form onSubmit={handleSubmit} className="p-6">
                    {/* Session Info */}
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center space-x-4 text-slate-900">
                            <div>
                                <p className="text-sm font-medium text-slate-600">Session Time</p>
                                <p className="text-lg font-bold">
                                    {session.start_time} - {session.end_time}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-600">Vehicle</p>
                                <p className="text-lg font-bold">
                                    {session.vehicle?.vehicle_number || 'N/A'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Category Tasks */}
                    <div className="mb-6">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Practical Tasks</h3>
                        
                        {session.category_tasks && session.category_tasks.length > 0 ? (
                            <div className="space-y-3">
                                {session.category_tasks.map((task) => {
                                    const isSelected = selectedTasks.includes(task.id);
                                    
                                    // Find matching student task by task_name
                                    const studentTask = studentTasks.find(st => st.task_name === task.task_name);
                                    const isAlreadyCompleted = studentTask?.is_completed || false;
                                    const completedByAdmin = isAlreadyCompleted && studentTask?.completed_by && (
                                        studentTask.completed_by?.is_super_admin || studentTask.completed_by?.is_branch_manager
                                    );
                                    const canToggle = !isAlreadyCompleted || !completedByAdmin;
                                    
                                    return (
                                        <div
                                            key={task.id}
                                            className={`p-4 rounded-lg border-2 transition-all ${
                                                isSelected
                                                    ? 'bg-green-50 border-green-300'
                                                    : isAlreadyCompleted
                                                    ? completedByAdmin
                                                        ? 'bg-orange-50 border-orange-300'
                                                        : 'bg-gray-50 border-gray-300'
                                                    : 'bg-white border-slate-300'
                                            }`}
                                        >
                                            <div className="flex items-start space-x-3">
                                                <button
                                                    type="button"
                                                    onClick={() => canToggle && handleTaskToggle(task.id)}
                                                    disabled={!canToggle}
                                                    className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                                                        isSelected || isAlreadyCompleted
                                                            ? 'bg-green-600 border-green-600 text-white'
                                                            : 'border-slate-400 hover:border-green-600'
                                                    } ${!canToggle ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                                                >
                                                    {(isSelected || isAlreadyCompleted) && (
                                                        <CheckCircle2 className="w-4 h-4" />
                                                    )}
                                                </button>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex-1">
                                                            <h4 className="text-base font-bold text-slate-900">
                                                                {task.task_name}
                                                            </h4>
                                                            {task.description && (
                                                                <p className="text-sm font-medium text-slate-700 mt-1">
                                                                    {task.description}
                                                                </p>
                                                            )}
                                                            {isAlreadyCompleted && studentTask?.completed_by && (
                                                                <div className="mt-2 flex items-center space-x-2 flex-wrap">
                                                                    <p className="text-xs font-bold text-slate-900 bg-green-100 px-2 py-1 rounded">
                                                                        ✅ Done
                                                                    </p>
                                                                    <p className="text-xs font-semibold text-slate-700">
                                                                        Completed by: <span className="text-slate-900 font-bold">{studentTask.completed_by?.name || 'User'}</span>
                                                                    </p>
                                                                    {studentTask.completed_at && (
                                                                        <p className="text-xs font-semibold text-slate-600">
                                                                            on {new Date(studentTask.completed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {completedByAdmin && (
                                                                <p className="text-xs font-semibold text-orange-600 mt-2 bg-orange-50 px-2 py-1 rounded inline-block border border-orange-200">
                                                                    🔒 Locked - Completed by Administrator
                                                                </p>
                                                            )}
                                                            {studentTask?.instructor_notes && (
                                                                <p className="text-xs text-slate-700 mt-2 italic whitespace-pre-wrap">"{studentTask.instructor_notes}"</p>
                                                            )}
                                                        </div>
                                                        {isAlreadyCompleted && !completedByAdmin && (
                                                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-bold border border-green-300">
                                                                Already Completed
                                                            </span>
                                                        )}
                                                        {completedByAdmin && (
                                                            <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-bold border border-orange-300 flex items-center space-x-1">
                                                                <Lock className="w-3 h-3" />
                                                                <span>Locked</span>
                                                            </span>
                                                        )}
                                                    </div>
                                                    
                                                    {/* Comment Input */}
                                                    {(isSelected || (isAlreadyCompleted && !completedByAdmin)) && (
                                                        <div className="mt-3">
                                                            <label className="block text-sm font-bold text-slate-900 mb-2">
                                                                Progress Notes
                                                            </label>
                                                            <textarea
                                                                value={comments[task.id] || ''}
                                                                onChange={(e) => handleCommentChange(task.id, e.target.value)}
                                                                disabled={isAlreadyCompleted && completedByAdmin}
                                                                rows="2"
                                                                className="w-full px-3 py-2 bg-white border border-slate-400 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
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
                            <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-300">
                                <p className="text-slate-700 font-medium">No practical tasks defined for this license category.</p>
                            </div>
                        )}
                    </div>

                    {/* Form Actions */}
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
                            disabled={processing}
                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                            <Save className="w-4 h-4" />
                            <span>{processing ? 'Saving...' : selectedTasks.length > 0 ? 'Save Progress' : 'Save (No Tasks Selected)'}</span>
                        </button>
                    </div>

                    {/* Errors */}
                    {errors.completed_tasks && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-300 rounded-lg">
                            <p className="text-sm text-red-800 font-bold">{errors.completed_tasks}</p>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

