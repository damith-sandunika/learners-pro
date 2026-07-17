/**
 * License Categories Index Page
 * 
 * Displays all license categories with their tasks.
 * Super Admin can manage categories and tasks.
 * 
 * @package Resources\JS\Pages\LicenseCategories
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Award, Plus, Edit, Trash2, CheckCircle2, X, XCircle, BookOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import { useRef } from 'react';

export default function Index({ categories, examTasks: initialExamTasks = [] }) {
    const page = usePage();
    const [showModal, setShowModal] = useState(false);
    const [activeTab, setActiveTab] = useState('categories'); // 'categories' or 'tasks'
    const [showExamTasksModal, setShowExamTasksModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [editingExamTask, setEditingExamTask] = useState(null);
    const [examTasks, setExamTasks] = useState(initialExamTasks || []);
    const examTaskInputRef = useRef(null);
    const [showTaskModal, setShowTaskModal] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        letter: '',
        name: '',
        description: '',
        vehicle_list: '',
        tasks: [{ task_name: '', description: '' }],
    });

    // Show toast notifications
    useEffect(() => {
        const flash = page?.props?.flash || {};
        if (flash.success) {
            toast.success(flash.success);
        }
        if (flash.error || errors.error) {
            toast.error(flash.error || errors.error || 'Failed to save category');
        }
        if (errors.tasks) {
            toast.error(errors.tasks || 'At least one task is required. Please add tasks with names.');
        }
    }, [page?.props?.flash, errors.error, errors.tasks]);
    
    // Initialize tasks when modal opens
    useEffect(() => {
        if (showModal && (!data.tasks || data.tasks.length === 0)) {
            setData('tasks', [{ task_name: '', description: '' }]);
        }
    }, [showModal]); // eslint-disable-line react-hooks/exhaustive-deps

    /**
     * Handle form submission (Create or Update)
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Filter out empty tasks before submission
        const validTasks = (data.tasks || []).filter(task => task.task_name && task.task_name.trim() !== '');
        
        // Validate at least one task exists
        if (validTasks.length === 0) {
            toast.error('At least one task is required. Please add at least one task with a name.');
            return;
        }
        
        const submitData = {
            ...data,
            tasks: validTasks,
        };
        
        if (editingCategory) {
            // Update existing category
            put(route('license-categories.update', editingCategory.id), submitData, {
                preserveScroll: true,
                onSuccess: () => {
                    setShowModal(false);
                    setEditingCategory(null);
                    reset();
                    setData('tasks', [{ task_name: '', description: '' }]);
                },
                onError: (errors) => {
                    if (errors.error) {
                        toast.error(errors.error);
                    } else if (errors.tasks) {
                        toast.error('Please ensure at least one task is provided with a valid name.');
                    } else {
                        toast.error('Failed to update category. Please check the form for errors.');
                    }
                },
            });
        } else {
            // Create new category
            post(route('license-categories.store'), submitData, {
                preserveScroll: true,
                onSuccess: () => {
                    setShowModal(false);
                    reset();
                    setData('tasks', [{ task_name: '', description: '' }]);
                },
                onError: (errors) => {
                    if (errors.error) {
                        toast.error(errors.error);
                    } else if (errors.tasks) {
                        toast.error('Please ensure at least one task is provided with a valid name.');
                    } else {
                        toast.error('Failed to save category. Please check the form for errors.');
                    }
                },
            });
        }
    };

    /**
     * Handle Edit button click
     */
    const handleEdit = (category) => {
        setEditingCategory(category);
        setData('letter', category.letter || '');
        setData('name', category.name || '');
        setData('description', category.description || '');
        setData('vehicle_list', category.vehicle_list || '');
        
        // Map category tasks to form data format
        const tasksData = category.tasks && category.tasks.length > 0 
            ? category.tasks.map(task => ({
                id: task.id,
                task_name: task.task_name || '',
                description: task.description || '',
            }))
            : [{ task_name: '', description: '' }];
        
        setData('tasks', tasksData);
        setShowModal(true);
    };

    /**
     * Handle modal close - reset form and editing state
     */
    const handleCloseModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        reset();
        setData('tasks', [{ task_name: '', description: '' }]);
    };

    /**
     * Add a new task row
     */
    const addTask = () => {
        const currentTasks = data.tasks || [];
        setData('tasks', [...currentTasks, { task_name: '', description: '' }]);
    };

    /**
     * Remove a task row
     */
    const removeTask = (index) => {
        const currentTasks = data.tasks || [];
        if (currentTasks.length > 1) {
            const updatedTasks = currentTasks.filter((_, i) => i !== index);
            setData('tasks', updatedTasks);
        }
    };

    /**
     * Update a task field
     */
    const updateTask = (index, field, value) => {
        const currentTasks = [...(data.tasks || [])];
        currentTasks[index] = {
            ...currentTasks[index],
            [field]: value
        };
        setData('tasks', currentTasks);
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="License Categories" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">License Categories</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage License Categories</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        {activeTab === 'categories' && (
                            <button
                                onClick={() => {
                                    setEditingCategory(null);
                                    reset();
                                    setData('tasks', [{ task_name: '', description: '' }]);
                                    setShowModal(true);
                                }}
                                className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                            >
                                <Plus className="w-4 h-4" />
                                <span className="hidden sm:inline">Add Category</span>
                                <span className="sm:hidden">Add</span>
                            </button>
                        )}
                        {activeTab === 'tasks' && (
                            <button
                                onClick={() => {
                                    setEditingExamTask(null);
                                    setShowTaskModal(true);
                                }}
                                className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                            >
                                <Plus className="w-4 h-4" />
                                <span className="hidden sm:inline">Add New Exam Task</span>
                                <span className="sm:hidden">Add Task</span>
                            </button>
                        )}
                    </div>
                </div>
                
                {/* Tabs Navigation */}
                <div className="flex border-b border-slate-200 mt-2 mb-4 space-x-6 px-1">
                    <button
                        onClick={() => setActiveTab('categories')}
                        className={`py-3 text-sm sm:text-base font-bold border-b-2 transition-all ${
                            activeTab === 'categories'
                                ? 'border-indigo-600 text-indigo-700'
                                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                        }`}
                    >
                        License Categories
                    </button>
                    <button
                        onClick={() => setActiveTab('tasks')}
                        className={`py-3 text-sm sm:text-base font-bold border-b-2 transition-all ${
                            activeTab === 'tasks'
                                ? 'border-indigo-600 text-indigo-700'
                                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                        }`}
                    >
                        Exam Tasks (Theory Lessons)
                    </button>
                </div>

                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4 mb-4">
                    <div className="flex flex-wrap gap-2">
                        {activeTab === 'categories' && (
                            <button
                            onClick={() => {
                                setEditingCategory(null);
                                reset();
                                setData('tasks', [{ task_name: '', description: '' }]);
                                setShowModal(true);
                            }}
                            className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">Add Category</span>
                            <span className="sm:hidden">Add</span>
                        </button>
                        )}
                        {activeTab === 'tasks' && (
                            <button
                                onClick={() => {
                                    setEditingExamTask(null);
                                    setShowTaskModal(true);
                                }}
                                className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Add Task</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="space-y-4 md:space-y-6">
                {/* CATEGORIES TAB */}
                {activeTab === 'categories' && (
                    <>
                    {categories && categories.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                        {categories.map((category) => (
                            <div
                                key={category.id}
                                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <div className="flex items-center space-x-3 mb-2">
                                            <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold text-2xl shadow-sm">
                                                {category.letter}
                                            </span>
                                            <div>
                                                <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">{category.name}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => handleEdit(category)}
                                            className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                            title="Edit"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (confirm('Delete this category? This will also delete all associated tasks.')) {
                                                    router.delete(route('license-categories.destroy', category.id), {
                                                        preserveScroll: true,
                                                        onSuccess: () => {
                                                            toast.success('Category deleted successfully.');
                                                        },
                                                        onError: () => {
                                                            toast.error('Failed to delete category.');
                                                        },
                                                    });
                                                }
                                            }}
                                            className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                
                                {category.description && (
                                    <p className="text-sm font-medium text-slate-700 mb-4">{category.description}</p>
                                )}
                                
                                {category.vehicle_list && (
                                    <div className="mb-4">
                                        <p className="text-xs font-bold text-slate-900 mb-1">Vehicles:</p>
                                        <p className="text-sm font-medium text-slate-700">{category.vehicle_list}</p>
                                    </div>
                                )}
                                
                                <div className="mt-4 pt-4 border-t border-slate-300">
                                    <p className="text-xs font-bold text-slate-900 mb-2">
                                        Tasks ({category.tasks?.length || 0}):
                                    </p>
                                    {category.tasks && category.tasks.length > 0 ? (
                                        <div className="space-y-2">
                                            {category.tasks.map((task) => (
                                                <div
                                                    key={task.id}
                                                    className="flex items-center space-x-2 p-2 bg-white/50 rounded-lg"
                                                >
                                                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-bold text-slate-900 truncate">
                                                            {task.task_name}
                                                        </p>
                                                        {task.description && (
                                                            <p className="text-xs text-slate-600 truncate">
                                                                {task.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-slate-600 italic">No tasks defined</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 md:p-12 text-center">
                        <Award className="w-12 h-12 md:w-16 md:h-16 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-2">No License Categories</h3>
                        <p className="text-xs md:text-sm font-medium text-slate-700 mb-4 md:mb-6">
                            Get started by creating your first license category.
                        </p>
                        <button
                            onClick={() => {
                                setEditingCategory(null);
                                reset();
                                setData('tasks', [{ task_name: '', description: '' }]);
                                setShowModal(true);
                            }}
                            className="inline-flex items-center space-x-1 md:space-x-2 px-4 py-2 md:px-6 md:py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                        >
                            <Plus className="w-4 h-4 md:w-5 md:h-5" />
                            <span className="hidden sm:inline">Create First Category</span>
                            <span className="sm:hidden">Create</span>
                        </button>
                    </div>
                )}
                </>
                )}

                {/* TASKS TAB */}
                {activeTab === 'tasks' && (
                    <ExamTasksTab
                        examTasks={examTasks}
                        setExamTasks={setExamTasks}
                        editingExamTask={editingExamTask}
                        setEditingExamTask={setEditingExamTask}
                        showTaskModal={showTaskModal}
                        setShowTaskModal={setShowTaskModal}
                    />
                )}
            </div>

            {/* Add Category Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 md:p-4">
                    <div className="rounded-2xl bg-white/90 backdrop-blur-xl border-2 border-slate-300 shadow-2xl p-4 md:p-8 max-w-3xl w-full max-h-[95vh] md:max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">
                                {editingCategory ? '✏️ Edit License Category' : '➕ Add License Category'}
                            </h3>
                            <button
                                onClick={handleCloseModal}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                            >
                                <XCircle className="w-5 h-5 text-slate-600" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Category Letter */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">
                                    Category Letter <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.letter}
                                    onChange={(e) => setData('letter', e.target.value)}
                                    placeholder="e.g., B, A, C1"
                                    maxLength={10}
                                    disabled={!!editingCategory}
                                    className={`w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold ${editingCategory ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    required
                                />
                                {errors.letter && (
                                    <p className="mt-1 text-xs md:text-sm text-red-600 font-bold">{errors.letter}</p>
                                )}
                            </div>

                            {/* Category Name */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">
                                    Category Name <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    placeholder="e.g., Light Motor Vehicle"
                                    maxLength={191}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    required
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs md:text-sm text-red-600 font-bold">{errors.name}</p>
                                )}
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">
                                    Description
                                </label>
                                <textarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Category description (optional)"
                                    rows={3}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-medium resize-none"
                                />
                                {errors.description && (
                                    <p className="mt-1 text-xs md:text-sm text-red-600 font-bold">{errors.description}</p>
                                )}
                            </div>

                            {/* Vehicle List */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">
                                    Vehicle List
                                </label>
                                <textarea
                                    value={data.vehicle_list}
                                    onChange={(e) => setData('vehicle_list', e.target.value)}
                                    placeholder="Comma-separated list of vehicles (e.g., Car, Van, SUV)"
                                    rows={3}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-medium resize-none"
                                />
                                {errors.vehicle_list && (
                                    <p className="mt-1 text-xs md:text-sm text-red-600 font-bold">{errors.vehicle_list}</p>
                                )}
                            </div>

                            {/* Tasks Section */}
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <label className="block text-sm font-bold text-slate-900 whitespace-nowrap">
                                        Practical Tasks
                                    </label>
                                    <button
                                        type="button"
                                        onClick={addTask}
                                        className="inline-flex items-center space-x-1 px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold transition-all"
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span>Add Task</span>
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {data.tasks && data.tasks.length > 0 ? (
                                        data.tasks.map((task, index) => (
                                            <div
                                                key={index}
                                                className="p-4 bg-white/50 border border-slate-300 rounded-lg"
                                            >
                                                <div className="flex items-start space-x-2">
                                                    <div className="flex-1 space-y-2">
                                                        <input
                                                            type="text"
                                                            value={task?.task_name || ''}
                                                            onChange={(e) => updateTask(index, 'task_name', e.target.value)}
                                                            placeholder="Task Name (e.g., Hill Start, 3-point turn)"
                                                            className={`w-full px-4 py-2 bg-white/70 backdrop-blur-sm border rounded-lg text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold ${
                                                                errors[`tasks.${index}.task_name`] ? 'border-red-500 focus:border-red-500' : 'border-slate-400 focus:border-indigo-500'
                                                            }`}
                                                            required={index === 0}
                                                        />
                                                        {errors[`tasks.${index}.task_name`] && (
                                                            <p className="text-xs text-red-600 font-bold mt-1">{errors[`tasks.${index}.task_name`]}</p>
                                                        )}
                                                        <input
                                                            type="text"
                                                            value={task?.description || ''}
                                                            onChange={(e) => updateTask(index, 'description', e.target.value)}
                                                            placeholder="Task Description (optional)"
                                                            className="w-full px-4 py-2 bg-white/70 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-medium"
                                                        />
                                                    </div>
                                                    {data.tasks.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => removeTask(index)}
                                                            className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all mt-1 flex-shrink-0"
                                                            title="Remove Task"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                                            <p className="text-sm font-bold text-yellow-800">⚠️ At least one task is required. Click "Add Task" to add tasks.</p>
                                        </div>
                                    )}
                                </div>
                                {errors.tasks && typeof errors.tasks === 'string' && (
                                    <div className="mt-3 p-3 bg-red-50 border-2 border-red-300 rounded-lg">
                                        <p className="text-sm font-bold text-red-700">{errors.tasks}</p>
                                    </div>
                                )}
                                {errors['tasks.0.task_name'] && (
                                    <p className="mt-2 text-xs md:text-sm text-red-600 font-bold">At least one task with a name is required</p>
                                )}
                            </div>

                            {/* Form Actions */}
                            <div className="flex items-center justify-end space-x-2 md:space-x-3 pt-4 border-t border-slate-300">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-3 py-1.5 md:px-6 md:py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg text-sm md:text-base font-bold transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-3 py-1.5 md:px-6 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? (editingCategory ? 'Updating...' : 'Saving...') : (editingCategory ? 'Update Category' : 'Save Category')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </AuthenticatedLayout>
    );
}

/**
 * Exam Tasks Management Tab Component
 */
function ExamTasksTab({ examTasks, setExamTasks, editingExamTask, setEditingExamTask, showTaskModal, setShowTaskModal }) {
    const { data, setData, post, put, delete: deleteMethod, processing, errors, reset } = useForm({
        task_name: '',
        description: '',
        order: examTasks.length > 0 ? Math.max(...examTasks.map(t => t.order || 0)) + 1 : 0,
    });

    const handleEdit = (task) => {
        setEditingExamTask(task);
        setData({
            task_name: task.task_name || '',
            description: task.description || '',
            order: task.order || 0,
        });
        setShowTaskModal(true);
    };

    const handleCloseModal = () => {
        setShowTaskModal(false);
        setEditingExamTask(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (editingExamTask) {
            put(route('exam-tasks.update', editingExamTask.id), {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    setEditingExamTask(null);
                    setShowTaskModal(false);
                    router.reload({ only: ['examTasks'] });
                },
            });
        } else {
            post(route('exam-tasks.store'), {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    setShowTaskModal(false);
                    router.reload({ only: ['examTasks'] });
                },
            });
        }
    };

    const handleDelete = (taskId) => {
        if (confirm('Are you sure you want to delete this exam task?')) {
            deleteMethod(route('exam-tasks.destroy', taskId), {
                preserveScroll: true,
                onSuccess: () => {
                    router.reload({ only: ['examTasks'] });
                },
            });
        }
    };

    return (
        <>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6 mb-6">
            <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Theory Lessons / Exam Tasks</h4>
            {examTasks && examTasks.length > 0 ? (
                <div className="space-y-2">
                    {examTasks.map((task) => (
                        <div
                            key={task.id}
                            className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <div className="flex-1">
                                <p className="text-sm font-bold text-slate-900">{task.task_name}</p>
                                {task.description && (
                                    <p className="text-xs text-slate-500 mt-1">{task.description}</p>
                                )}
                            </div>
                            <div className="flex items-center space-x-2">
                                <button
                                    onClick={() => handleEdit(task)}
                                    className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                    title="Edit"
                                >
                                    <Edit className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(task.id)}
                                    className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                    title="Delete"
                                >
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

        {/* Add/Edit Task Modal */}
        {showTaskModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 w-full max-w-md">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-black text-slate-900">
                            {editingExamTask ? '✏️ Edit Exam Task' : '➕ Add New Exam Task'}
                        </h3>
                        <button
                            onClick={handleCloseModal}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                        >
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
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none font-medium"
                                autoFocus
                                required
                            />
                            {errors.task_name && (
                                <p className="mt-1 text-xs text-red-600 font-bold">{errors.task_name}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">
                                Description
                            </label>
                            <textarea
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                placeholder="Optional description of the lesson"
                                rows={3}
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none font-medium resize-none"
                            />
                            {errors.description && (
                                <p className="mt-1 text-xs text-red-600 font-bold">{errors.description}</p>
                            )}
                        </div>

                        <div className="flex items-center justify-end space-x-3 pt-2">
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Saving...' : (editingExamTask ? 'Update Task' : 'Add Task')}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}
        </>
    );
}
