import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Edit, Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import CategoryFormModal from '@/Components/LicenseCategories/CategoryFormModal';
import ExamTasksTab from '@/Components/LicenseCategories/ExamTasksTab';

export default function Index({ categories, examTasks: initialExamTasks = [] }) {
    const page = usePage();
    const [showModal, setShowModal] = useState(false);
    const [activeTab, setActiveTab] = useState('categories');
    const [editingCategory, setEditingCategory] = useState(null);
    const [editingExamTask, setEditingExamTask] = useState(null);
    const [showTaskModal, setShowTaskModal] = useState(false);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        letter: '', name: '', description: '', vehicle_list: '',
        tasks: [{ task_name: '', description: '' }],
    });

    useEffect(() => {
        const flash = page?.props?.flash || {};
        if (flash.success) toast.success(flash.success);
        if (flash.error || errors.error) toast.error(flash.error || errors.error || 'Failed to save category');
        if (errors.tasks) toast.error(errors.tasks || 'At least one task is required.');
    }, [page?.props?.flash, errors.error, errors.tasks]);

    const openCreateModal = () => {
        setEditingCategory(null);
        reset();
        setData('tasks', [{ task_name: '', description: '' }]);
        setShowModal(true);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setData({
            letter: category.letter || '',
            name: category.name || '',
            description: category.description || '',
            vehicle_list: category.vehicle_list || '',
            tasks: category.tasks?.length > 0
                ? category.tasks.map((t) => ({ id: t.id, task_name: t.task_name || '', description: t.description || '' }))
                : [{ task_name: '', description: '' }],
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        reset();
        setData('tasks', [{ task_name: '', description: '' }]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const validTasks = (data.tasks || []).filter((t) => t.task_name?.trim());
        if (validTasks.length === 0) {
            toast.error('At least one task is required.');
            return;
        }
        const opts = {
            preserveScroll: true,
            onSuccess: handleCloseModal,
            onError: (errs) => toast.error(errs.error || errs.tasks || 'Failed to save category.'),
        };
        if (editingCategory) {
            put(route('license-categories.update', editingCategory.id), { ...data, tasks: validTasks }, opts);
        } else {
            post(route('license-categories.store'), { ...data, tasks: validTasks }, opts);
        }
    };

    const actionButton = activeTab === 'categories' ? (
        <button onClick={openCreateModal} className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm">
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
        </button>
    ) : (
        <button onClick={() => { setEditingExamTask(null); setShowTaskModal(true); }} className="inline-flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold shadow-sm">
            <Plus className="w-4 h-4" />
            <span>Add New Exam Task</span>
        </button>
    );

    return (
        <AuthenticatedLayout
            pageTitle="License Categories"
            pageSubtitle="Manage vehicle license classes & theory exam tasks"
            headerActions={actionButton}
        >
            <Head title="License Categories" />
            <div className="mb-4">
                <div className="flex border-b border-slate-200 space-x-6 px-1">
                    {['categories', 'tasks'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-2.5 text-xs sm:text-sm font-bold border-b-2 transition-all ${
                                activeTab === tab ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            {tab === 'categories' ? 'License Categories' : 'Exam Tasks (Theory Lessons)'}
                        </button>
                    ))}
                </div>
            </div>

            {activeTab === 'categories' ? (
                categories?.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                        {categories.map((category) => (
                            <div key={category.id} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center space-x-3">
                                        <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold text-2xl shadow-sm">{category.letter}</span>
                                        <p className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">{category.name}</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button onClick={() => handleEdit(category)} className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg" title="Edit"><Edit className="w-4 h-4" /></button>
                                        <button
                                            onClick={() => {
                                                if (confirm('Delete this category?')) {
                                                    router.delete(route('license-categories.destroy', category.id), {
                                                        preserveScroll: true,
                                                        onSuccess: () => toast.success('Category deleted successfully.'),
                                                        onError: () => toast.error('Failed to delete category.'),
                                                    });
                                                }
                                            }}
                                            className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                {category.description && <p className="text-sm font-medium text-slate-700 mb-4">{category.description}</p>}
                                {category.vehicle_list && <p className="text-sm font-medium text-slate-700 mb-4"><strong>Vehicles:</strong> {category.vehicle_list}</p>}
                                <div className="mt-4 pt-4 border-t border-slate-300">
                                    <p className="text-xs font-bold text-slate-900 mb-2">Tasks ({category.tasks?.length || 0}):</p>
                                    {category.tasks?.length > 0 ? (
                                        <div className="space-y-2">
                                            {category.tasks.map((task) => (
                                                <div key={task.id} className="flex items-center space-x-2 p-2 bg-white/50 rounded-lg">
                                                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                                                    <p className="text-sm font-bold text-slate-900 truncate">{task.task_name}</p>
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
                        <Award className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-slate-900 mb-2">No License Categories</h3>
                        <button onClick={openCreateModal} className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold">
                            <Plus className="w-5 h-5" />
                            <span>Create First Category</span>
                        </button>
                    </div>
                )
            ) : (
                <ExamTasksTab examTasks={initialExamTasks} editingExamTask={editingExamTask} setEditingExamTask={setEditingExamTask} showTaskModal={showTaskModal} setShowTaskModal={setShowTaskModal} />
            )}

            <CategoryFormModal
                show={showModal}
                editingCategory={editingCategory}
                data={data}
                setData={setData}
                errors={errors}
                processing={processing}
                onClose={handleCloseModal}
                onSubmit={handleSubmit}
                onAddTask={() => setData('tasks', [...(data.tasks || []), { task_name: '', description: '' }])}
                onRemoveTask={(idx) => data.tasks.length > 1 && setData('tasks', data.tasks.filter((_, i) => i !== idx))}
                onUpdateTask={(idx, field, val) => {
                    const next = [...(data.tasks || [])];
                    next[idx] = { ...next[idx], [field]: val };
                    setData('tasks', next);
                }}
            />
        </AuthenticatedLayout>
    );
}
