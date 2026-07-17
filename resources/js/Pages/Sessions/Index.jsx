/**
 * Sessions Index Page
 * 
 * Displays a list of all practical sessions with filters and attendance tracking.
 * 
 * @package Resources\JS\Pages\Sessions
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Calendar, Clock, GraduationCap, Car, User, CheckCircle2, XCircle, Trash2, Users, X, Search } from 'lucide-react';
import DeleteConfirmationModal from '@/Components/DeleteConfirmationModal';

export default function Index({ sessions, filters, students, vehicles, instructors, theoryTasks, practicalTasks }) {
    const user = usePage().props.auth.user;
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [deleteSessionId, setDeleteSessionId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [showBulkModal, setShowBulkModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudents, setSelectedStudents] = useState([]);
    
    // Group Edit Modal State
    const [showEditGroupModal, setShowEditGroupModal] = useState(false);
    const [editingGroup, setEditingGroup] = useState(null);
    const { data: editData, setData: setEditData, put: putEdit, processing: editProcessing, errors: editErrors, reset: resetEdit } = useForm({
        session_ids: [],
        session_date: '',
        start_time: '',
        end_time: '',
        instructor_id: '',
        vehicle_id: '',
    });

    // Group sessions by Date, Time, Session Type, Instructor, Vehicle
    const groupedSessions = [];
    if (sessions?.data) {
        sessions.data.forEach((session) => {
            const key = `${session.session_date}_${session.start_time}_${session.end_time}_${session.session_type}_${session.instructor_id || 'unassigned'}_${session.vehicle_id || 'none'}`;
            const existing = groupedSessions.find((g) => g.key === key);
            if (existing) {
                existing.sessions.push(session);
            } else {
                groupedSessions.push({
                    key,
                    session_date: session.session_date,
                    start_time: session.start_time,
                    end_time: session.end_time,
                    session_type: session.session_type,
                    instructor: session.instructor,
                    vehicle: session.vehicle,
                    status: session.status,
                    sessions: [session]
                });
            }
        });
    }
    
    // Bulk booking form
    const { data: bulkData, setData: setBulkData, post: postBulk, processing: bulkProcessing, errors: bulkErrors, reset: resetBulk } = useForm({
        session_type: 'Practical',
        session_date: '',
        start_time: '',
        end_time: '',
        instructor_id: '',
        vehicle_id: '',
        student_ids: [],
        task_ids: [],
        task_names: [],
    });

    // Sync selectedStudents with form data
    useEffect(() => {
        if (selectedStudents.length > 0) {
            setBulkData('student_ids', selectedStudents.map(s => s.id));
        }
    }, [selectedStudents]);

    /**
     * Handle filter form submission
     */
    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('sessions.index'), {
            date_from: dateFrom || null,
            date_to: dateTo || null,
            status: statusFilter || null,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    /**
     * Format time
     */
    const formatTime = (time) => {
        if (!time) return '-';
        return new Date(`2000-01-01 ${time}`).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    /**
     * Get status badge color
     */
    const getStatusColor = (status) => {
        const colors = {
            Scheduled: 'bg-blue-100 text-blue-800 border border-blue-300',
            Completed: 'bg-green-100 text-green-800 border border-green-300',
            Canceled: 'bg-red-100 text-red-800 border border-red-300',
        };
        return colors[status] || colors.Scheduled;
    };

    /**
     * Handle attendance marking
     */
    const markAttendance = (sessionId, isPresent) => {
        if (confirm(`Mark student as ${isPresent ? 'present' : 'absent'}?`)) {
            router.patch(route('sessions.update', sessionId), {
                is_present: isPresent,
            }, {
                preserveScroll: true,
            });
        }
    };

    /**
     * Handle delete button click
     */
    const handleDeleteGroupClick = (group) => {
        setDeleteSessionId({ id: group.sessions.map(s => s.id), info: {
            date: formatDate(group.session_date),
            time: `${formatTime(group.start_time)} - ${formatTime(group.end_time)}`,
            student: `${group.sessions.length} student(s)`
        } });
        setShowDeleteModal(true);
    };

    /**
     * Handle delete confirmation
     */
    const handleConfirmDelete = () => {
        if (!deleteSessionId) return;
        
        setDeleting(true);
        router.delete(route('sessions.bulk-destroy'), {
            data: { session_ids: deleteSessionId.id },
            preserveScroll: true,
            onSuccess: () => {
                setShowDeleteModal(false);
                setDeleteSessionId(null);
                setDeleting(false);
            },
            onError: () => {
                setDeleting(false);
            },
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Sessions" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Sessions</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Sessions</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <button
                            onClick={() => setShowBulkModal(true)}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                        >
                            <Users className="w-5 h-5" />
                            <span>Book Class / Group Session</span>
                        </button>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => setShowBulkModal(true)}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold transition-all duration-200 shadow-sm hover:shadow-xl"
                        >
                            <Users className="w-5 h-5" />
                            <span>Book Class / Group Session</span>
                        </button>
                    </div>
                </div>
            </div>



            <div className="space-y-6">
                {/* Filter Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <form onSubmit={handleFilter} className="p-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
                            <div>
                                <label htmlFor="date_from" className="block text-sm font-medium text-slate-900 mb-2">
                                    From Date
                                </label>
                                <input
                                    type="date"
                                    id="date_from"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                />
                            </div>
                            <div>
                                <label htmlFor="date_to" className="block text-sm font-medium text-slate-900 mb-2">
                                    To Date
                                </label>
                                <input
                                    type="date"
                                    id="date_to"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                />
                            </div>
                            <div>
                                <label htmlFor="status" className="block text-sm font-medium text-slate-900 mb-2">
                                    Status
                                </label>
                                <select
                                    id="status"
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="Scheduled">Scheduled</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Canceled">Canceled</option>
                                </select>
                            </div>
                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                                >
                                    Filter
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Sessions Table */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Date</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Time</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Session Type</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Vehicle</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Instructor</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Students</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Status</th>
                                    <th className="px-4 md:px-6 py-3 text-right text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {groupedSessions.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="px-4 md:px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <Calendar className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-900 font-bold text-lg mb-1">No sessions found</p>
                                                <p className="text-slate-700 text-sm">Schedule a new session to get started.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    groupedSessions.map((group) => (
                                        <tr key={group.key} className="hover:bg-white/60 transition-colors">
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {formatDate(group.session_date)}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {formatTime(group.start_time)} - {formatTime(group.end_time)}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${
                                                    group.session_type === 'Theory'
                                                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                                        : 'bg-purple-100 text-purple-800 border border-purple-300'
                                                }`}>
                                                    {group.session_type || 'Practical'}
                                                </span>
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {group.session_type === 'Theory' ? 'N/A' : (group.vehicle?.vehicle_number || 'N/A')}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {group.instructor?.name || 'Not Assigned'}
                                            </td>
                                            <td className="px-4 md:px-6 py-4">
                                                <div className="flex flex-wrap gap-2">
                                                    {group.sessions.map(s => (
                                                        <Link
                                                            key={s.id}
                                                            href={route('students.show', s.student_id)}
                                                            title={s.student?.full_name}
                                                            className={`inline-flex items-center px-2 py-1 text-xs font-bold rounded-full border transition-all ${
                                                                s.is_present === true 
                                                                    ? 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200' 
                                                                    : s.is_present === false 
                                                                        ? 'bg-red-100 text-red-800 border-red-300 hover:bg-red-200' 
                                                                        : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200'
                                                            }`}
                                                        >
                                                            {s.student?.full_name?.split(' ')[0] || 'Unknown'}
                                                        </Link>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-bold rounded-full ${getStatusColor(group.status)}`}>
                                                    {group.status}
                                                </span>
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-right text-sm font-bold">
                                                <div className="flex items-center justify-end space-x-2">
                                                    {(user?.is_admin || user?.is_instructor) && (
                                                        <button
                                                            onClick={() => {
                                                                setEditingGroup(group);
                                                                setEditData({
                                                                    session_ids: group.sessions.map(s => s.id),
                                                                    student_ids: group.sessions.map(s => s.student_id),
                                                                    session_date: group.session_date,
                                                                    start_time: group.start_time,
                                                                    end_time: group.end_time,
                                                                    instructor_id: group.instructor?.id || '',
                                                                    vehicle_id: group.vehicle?.id || '',
                                                                    task_ids: [],
                                                                    task_names: [],
                                                                });
                                                                setSearchQuery('');
                                                                // Pre-fill selected students for the edit modal
                                                                const preSelected = group.sessions.map(s => students.find(st => st.id === s.student_id)).filter(Boolean);
                                                                setSelectedStudents(preSelected);
                                                                setShowEditGroupModal(true);
                                                            }}
                                                            className="inline-flex items-center space-x-1 px-3 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-300 transition-all"
                                                        >
                                                            <span>Edit</span>
                                                        </button>
                                                    )}
                                                    {user?.is_admin && (
                                                        <button
                                                            onClick={() => handleDeleteGroupClick(group)}
                                                            className="inline-flex items-center space-x-1 px-3 py-1 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg border border-red-300 transition-all"
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                            <span>Delete</span>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {sessions.links && sessions.links.length > 3 && (
                        <div className="px-6 py-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-700">
                                    Showing {sessions.from} to {sessions.to} of {sessions.total} results
                                </div>
                                <div className="flex space-x-2">
                                    {sessions.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || '#'}
                                            className={`px-3 py-2 text-sm rounded-lg transition-all ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'bg-white/60 text-slate-700 hover:bg-white/80 border border-white/40'
                                            } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Group Modal */}
            {showEditGroupModal && editingGroup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white/90 backdrop-blur-2xl border border-slate-300 rounded-2xl shadow-2xl w-full max-w-2xl m-4">
                        <div className="p-6 border-b border-slate-300">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-slate-900">Edit Group Session</h3>
                                <button
                                    onClick={() => {
                                        setShowEditGroupModal(false);
                                        setEditingGroup(null);
                                        resetEdit();
                                        setSelectedStudents([]);
                                        setSearchQuery('');
                                    }}
                                    className="text-slate-600 hover:text-slate-900 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                if (selectedStudents.length === 0) {
                                    alert('Please select at least one student.');
                                    return;
                                }
                                const sIds = selectedStudents.map(s => s.id);
                                setEditData('student_ids', sIds);
                                
                                putEdit(route('sessions.bulk-update'), {
                                    preserveScroll: true,
                                    data: { ...editData, student_ids: sIds },
                                    onSuccess: () => {
                                        setShowEditGroupModal(false);
                                        setEditingGroup(null);
                                        resetEdit();
                                        setSelectedStudents([]);
                                        setSearchQuery('');
                                    },
                                });
                            }}
                            className="p-6 space-y-4"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">Session Date</label>
                                    <input
                                        type="date"
                                        value={editData.session_date}
                                        onChange={(e) => setEditData('session_date', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                        required
                                    />
                                    {editErrors.session_date && <p className="text-xs text-red-600 font-bold mt-1">{editErrors.session_date}</p>}
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">Instructor (Optional)</label>
                                    <select
                                        value={editData.instructor_id}
                                        onChange={(e) => setEditData('instructor_id', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    >
                                        <option value="">Not Assigned</option>
                                        {instructors?.map((instructor) => (
                                            <option key={instructor.id} value={instructor.id}>{instructor.name}</option>
                                        ))}
                                    </select>
                                    {editErrors.instructor_id && <p className="text-xs text-red-600 font-bold mt-1">{editErrors.instructor_id}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">Start Time</label>
                                    <input
                                        type="time"
                                        value={editData.start_time}
                                        onChange={(e) => setEditData('start_time', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                        required
                                    />
                                    {editErrors.start_time && <p className="text-xs text-red-600 font-bold mt-1">{editErrors.start_time}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">End Time</label>
                                    <input
                                        type="time"
                                        value={editData.end_time}
                                        onChange={(e) => setEditData('end_time', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                        required
                                    />
                                    {editErrors.end_time && <p className="text-xs text-red-600 font-bold mt-1">{editErrors.end_time}</p>}
                                </div>
                                
                                {editingGroup.session_type === 'Practical' && (
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">Vehicle</label>
                                        <select
                                            value={editData.vehicle_id}
                                            onChange={(e) => setEditData('vehicle_id', e.target.value)}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                            required
                                        >
                                            <option value="">Select Vehicle</option>
                                            {vehicles?.map((v) => (
                                                <option key={v.id} value={v.id}>{v.vehicle_number} - {v.model}</option>
                                            ))}
                                        </select>
                                        {editErrors.vehicle_id && <p className="text-xs text-red-600 font-bold mt-1">{editErrors.vehicle_id}</p>}
                                    </div>
                                )}
                            </div>

                            {/* Task Selection */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    <GraduationCap className="w-4 h-4 inline mr-1" />
                                    Assign Tasks (Optional)
                                </label>
                                <p className="text-xs text-slate-500 mb-3">
                                    Selected tasks will be marked as completed for all selected students. Unchecking a task here will NOT undo its completion.
                                </p>
                                
                                <div className="max-h-48 overflow-y-auto border border-slate-300 rounded-lg bg-slate-50 p-3 space-y-2">
                                    {editingGroup.session_type === 'Theory' ? (
                                        theoryTasks && theoryTasks.length > 0 ? (
                                            theoryTasks.map((task) => (
                                                <label key={task.id} className="flex items-center space-x-3 p-2 hover:bg-slate-100 rounded-lg cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        value={task.id}
                                                        checked={(editData.task_ids || []).includes(task.id)}
                                                        onChange={(e) => {
                                                            const currentIds = editData.task_ids || [];
                                                            if (e.target.checked) {
                                                                setEditData('task_ids', [...currentIds, task.id]);
                                                            } else {
                                                                setEditData('task_ids', currentIds.filter(id => id !== task.id));
                                                            }
                                                        }}
                                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="text-sm font-bold text-slate-900">{task.task_name}</span>
                                                </label>
                                            ))
                                        ) : (
                                            <p className="text-sm text-slate-500 p-2">No theory tasks available.</p>
                                        )
                                    ) : (
                                        practicalTasks && practicalTasks.length > 0 ? (
                                            practicalTasks.map((taskName, index) => (
                                                <label key={index} className="flex items-center space-x-3 p-2 hover:bg-slate-100 rounded-lg cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        value={taskName}
                                                        checked={(editData.task_names || []).includes(taskName)}
                                                        onChange={(e) => {
                                                            const currentNames = editData.task_names || [];
                                                            if (e.target.checked) {
                                                                setEditData('task_names', [...currentNames, taskName]);
                                                            } else {
                                                                setEditData('task_names', currentNames.filter(name => name !== taskName));
                                                            }
                                                        }}
                                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="text-sm font-bold text-slate-900">{taskName}</span>
                                                </label>
                                            ))
                                        ) : (
                                            <p className="text-sm text-slate-500 p-2">No practical tasks available.</p>
                                        )
                                    )}
                                </div>
                            </div>

                            {/* Student Selection */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    <Users className="w-4 h-4 inline mr-1" />
                                    Select Students
                                </label>
                                
                                {/* Search Box */}
                                <div className="relative mb-4">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search by Index Number or Name..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    />
                                </div>

                                {/* Student List */}
                                <div className="max-h-60 overflow-y-auto border border-slate-300 rounded-lg bg-slate-50 p-2 space-y-2">
                                    {students?.filter(student => {
                                        if (!searchQuery) return true;
                                        const query = searchQuery.toLowerCase();
                                        return (
                                            student.full_name?.toLowerCase().includes(query) ||
                                            student.index_number?.toLowerCase().includes(query)
                                        );
                                    }).map((student) => {
                                        const isSelected = selectedStudents.some(s => s.id === student.id);
                                        return (
                                            <div
                                                key={student.id}
                                                onClick={() => {
                                                    if (isSelected) {
                                                        setSelectedStudents(selectedStudents.filter(s => s.id !== student.id));
                                                    } else {
                                                        setSelectedStudents([...selectedStudents, student]);
                                                    }
                                                }}
                                                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer border transition-all duration-200 ${
                                                    isSelected 
                                                        ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                                                        : 'bg-white border-transparent hover:border-slate-200 hover:bg-slate-50'
                                                }`}
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                                                        isSelected ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300'
                                                    }`}>
                                                        {isSelected && <CheckCircle2 className="w-3 h-3" />}
                                                    </div>
                                                    <div>
                                                        <p className={`text-sm font-bold ${isSelected ? 'text-indigo-900' : 'text-slate-900'}`}>
                                                            {student.full_name}
                                                        </p>
                                                        <p className="text-xs font-medium text-slate-500">
                                                            ID: {student.index_number}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {editErrors.student_ids && (
                                    <p className="text-xs text-red-600 font-bold mt-1">{editErrors.student_ids}</p>
                                )}
                            </div>
                            
                            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-300">
                                <button type="button" onClick={() => {
                                    setShowEditGroupModal(false);
                                    setEditingGroup(null);
                                    resetEdit();
                                    setSelectedStudents([]);
                                    setSearchQuery('');
                                }} className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-bold">Cancel</button>
                                <button type="submit" disabled={editProcessing} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold">
                                    {editProcessing ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeleteSessionId(null);
                }}
                onConfirm={handleConfirmDelete}
                title="Delete Session"
                message={`Are you sure you want to delete the session on ${deleteSessionId?.info?.date} at ${deleteSessionId?.info?.time} for ${deleteSessionId?.info?.student}?`}
                itemName="session"
                processing={deleting}
            />

            {/* Bulk Booking Modal */}
            {showBulkModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white/90 backdrop-blur-2xl border border-slate-300 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
                        <div className="p-6 border-b border-slate-300">
                            <div className="flex items-center justify-between">
                                <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">Book Class / Group Session</h3>
                                <button
                                    onClick={() => {
                                        setShowBulkModal(false);
                                        resetBulk();
                                        setSelectedStudents([]);
                                        setSearchQuery('');
                                    }}
                                    className="text-slate-600 hover:text-slate-900 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                // Ensure at least one student is selected
                                if (selectedStudents.length === 0) {
                                    alert('Please select at least one student.');
                                    return;
                                }
                                // Ensure vehicle is selected for Practical sessions
                                if (bulkData.session_type === 'Practical' && !bulkData.vehicle_id) {
                                    alert('Please select a vehicle for Practical sessions.');
                                    return;
                                }
                                // Map selected students to IDs array
                                const studentIds = selectedStudents.map(s => s.id);
                                // Update form data synchronously
                                setBulkData('student_ids', studentIds);
                                // Submit using router.post directly with complete data to ensure student_ids is included
                                postBulk(route('sessions.bulk'), {
                                    preserveScroll: true,
                                    onSuccess: () => {
                                        setShowBulkModal(false);
                                        resetBulk();
                                        setSelectedStudents([]);
                                        setSearchQuery('');
                                        // Refresh the page data
                                        router.reload({ only: ['sessions'] });
                                    },
                                    onError: (errors) => {
                                        console.error('Bulk booking errors:', errors);
                                        // Errors are already displayed via bulkErrors
                                    },
                                });
                            }}
                            className="p-6 space-y-6"
                        >
                            {/* Session Type Toggle */}
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-slate-900 mb-3">Session Type</label>
                                <div className="flex space-x-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setBulkData('session_type', 'Theory');
                                            setBulkData('vehicle_id', null); // Clear vehicle when switching to Theory
                                        }}
                                        className={`flex-1 px-6 py-3 rounded-lg font-bold transition-all ${
                                            bulkData.session_type === 'Theory'
                                                ? 'bg-indigo-600 text-white shadow-sm'
                                                : 'bg-white/50 text-slate-900 border-2 border-slate-300 hover:border-indigo-300'
                                        }`}
                                    >
                                        Theory
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setBulkData('session_type', 'Practical')}
                                        className={`flex-1 px-6 py-3 rounded-lg font-bold transition-all ${
                                            bulkData.session_type === 'Practical'
                                                ? 'bg-indigo-600 text-white shadow-sm'
                                                : 'bg-white/50 text-slate-900 border-2 border-slate-300 hover:border-indigo-300'
                                        }`}
                                    >
                                        Practical
                                    </button>
                                </div>
                                {bulkErrors.session_type && (
                                    <p className="text-xs text-red-600 font-bold mt-1">{bulkErrors.session_type}</p>
                                )}
                            </div>

                            {/* Session Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        <Calendar className="w-4 h-4 inline mr-1" />
                                        Session Date
                                    </label>
                                    <input
                                        type="date"
                                        value={bulkData.session_date}
                                        onChange={(e) => setBulkData('session_date', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                        required
                                    />
                                    {bulkErrors.session_date && (
                                        <p className="text-xs text-red-600 font-bold mt-1">{bulkErrors.session_date}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        <Clock className="w-4 h-4 inline mr-1" />
                                        Start Time
                                    </label>
                                    <input
                                        type="time"
                                        value={bulkData.start_time}
                                        onChange={(e) => setBulkData('start_time', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                        required
                                    />
                                    {bulkErrors.start_time && (
                                        <p className="text-xs text-red-600 font-bold mt-1">{bulkErrors.start_time}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        <Clock className="w-4 h-4 inline mr-1" />
                                        End Time
                                    </label>
                                    <input
                                        type="time"
                                        value={bulkData.end_time}
                                        onChange={(e) => setBulkData('end_time', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                        required
                                    />
                                    {bulkErrors.end_time && (
                                        <p className="text-xs text-red-600 font-bold mt-1">{bulkErrors.end_time}</p>
                                    )}
                                </div>

                                {/* Vehicle Selection - Only show for Practical sessions */}
                                {bulkData.session_type === 'Practical' && (
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">
                                            <Car className="w-4 h-4 inline mr-1" />
                                            Vehicle <span className="text-red-600">*</span>
                                        </label>
                                        <select
                                            value={bulkData.vehicle_id}
                                            onChange={(e) => setBulkData('vehicle_id', e.target.value)}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                            required={bulkData.session_type === 'Practical'}
                                        >
                                            <option value="">Select Vehicle</option>
                                            {vehicles?.map((vehicle) => (
                                                <option key={vehicle.id} value={vehicle.id}>
                                                    {vehicle.vehicle_number} - {vehicle.model}
                                                </option>
                                            ))}
                                        </select>
                                        {bulkErrors.vehicle_id && (
                                            <p className="text-xs text-red-600 font-bold mt-1">{bulkErrors.vehicle_id}</p>
                                        )}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        <User className="w-4 h-4 inline mr-1" />
                                        Instructor (Optional)
                                    </label>
                                    <select
                                        value={bulkData.instructor_id}
                                        onChange={(e) => setBulkData('instructor_id', e.target.value)}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    >
                                        <option value="">Not Assigned</option>
                                        {instructors?.map((instructor) => (
                                            <option key={instructor.id} value={instructor.id}>
                                                {instructor.name}
                                            </option>
                                        ))}
                                    </select>
                                    {bulkErrors.instructor_id && (
                                        <p className="text-xs text-red-600 font-bold mt-1">{bulkErrors.instructor_id}</p>
                                    )}
                                </div>
                            </div>

                            {/* Task Selection */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    <GraduationCap className="w-4 h-4 inline mr-1" />
                                    Assign Tasks (Optional)
                                </label>
                                <p className="text-xs text-slate-500 mb-3">
                                    Selected tasks will be automatically marked as completed for all present students in this session.
                                </p>
                                
                                <div className="max-h-48 overflow-y-auto border border-slate-300 rounded-lg bg-white p-3 space-y-2">
                                    {bulkData.session_type === 'Theory' ? (
                                        theoryTasks && theoryTasks.length > 0 ? (
                                            theoryTasks.map((task) => (
                                                <label key={task.id} className="flex items-center space-x-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        value={task.id}
                                                        checked={(bulkData.task_ids || []).includes(task.id)}
                                                        onChange={(e) => {
                                                            const currentIds = bulkData.task_ids || [];
                                                            if (e.target.checked) {
                                                                setBulkData('task_ids', [...currentIds, task.id]);
                                                            } else {
                                                                setBulkData('task_ids', currentIds.filter(id => id !== task.id));
                                                            }
                                                        }}
                                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="text-sm font-bold text-slate-900">{task.task_name}</span>
                                                </label>
                                            ))
                                        ) : (
                                            <p className="text-sm text-slate-500 p-2">No theory tasks available.</p>
                                        )
                                    ) : (
                                        practicalTasks && practicalTasks.length > 0 ? (
                                            practicalTasks.map((taskName, index) => (
                                                <label key={index} className="flex items-center space-x-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        value={taskName}
                                                        checked={(bulkData.task_names || []).includes(taskName)}
                                                        onChange={(e) => {
                                                            const currentNames = bulkData.task_names || [];
                                                            if (e.target.checked) {
                                                                setBulkData('task_names', [...currentNames, taskName]);
                                                            } else {
                                                                setBulkData('task_names', currentNames.filter(name => name !== taskName));
                                                            }
                                                        }}
                                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="text-sm font-bold text-slate-900">{taskName}</span>
                                                </label>
                                            ))
                                        ) : (
                                            <p className="text-sm text-slate-500 p-2">No practical tasks available.</p>
                                        )
                                    )}
                                </div>
                            </div>

                            {/* Student Selection */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    <Users className="w-4 h-4 inline mr-1" />
                                    Select Students
                                </label>
                                
                                {/* Search Box */}
                                <div className="relative mb-4">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search by Index Number or Name..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    />
                                </div>

                                {/* Student List */}
                                <div className="max-h-60 overflow-y-auto border border-slate-300 rounded-lg bg-white backdrop-blur-sm p-2 space-y-2">
                                    {students?.filter(student => {
                                        if (!searchQuery) return true;
                                        const query = searchQuery.toLowerCase();
                                        return (
                                            student.full_name?.toLowerCase().includes(query) ||
                                            student.index_number?.toLowerCase().includes(query)
                                        );
                                    }).map((student) => {
                                        const isSelected = selectedStudents.some(s => s.id === student.id);
                                        return (
                                            <div
                                                key={student.id}
                                                onClick={() => {
                                                    if (isSelected) {
                                                        setSelectedStudents(selectedStudents.filter(s => s.id !== student.id));
                                                    } else {
                                                        setSelectedStudents([...selectedStudents, student]);
                                                    }
                                                }}
                                                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                                    isSelected
                                                        ? 'bg-indigo-50 border-indigo-500'
                                                        : 'bg-white/50 border-slate-300 hover:border-indigo-300'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="font-bold text-slate-900">{student.full_name}</p>
                                                        {student.index_number && (
                                                            <p className="text-xs text-slate-600">Index: {student.index_number}</p>
                                                        )}
                                                    </div>
                                                    {isSelected && (
                                                        <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {selectedStudents.length > 0 && (
                                    <div className="mt-4 p-3 bg-indigo-50 border border-indigo-300 rounded-lg">
                                        <p className="text-sm font-bold text-slate-900">
                                            {selectedStudents.length} student(s) selected
                                        </p>
                                    </div>
                                )}

                                {bulkErrors.student_ids && (
                                    <p className="text-xs text-red-600 font-bold mt-1">{bulkErrors.student_ids}</p>
                                )}
                                {bulkErrors.bulk_booking && (
                                    <div className="mt-4 p-3 bg-red-50 border-2 border-red-300 rounded-lg">
                                        <p className="text-sm text-red-700 font-bold">{bulkErrors.bulk_booking}</p>
                                    </div>
                                )}
                            </div>

                            {/* Submit Buttons */}
                            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-300">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowBulkModal(false);
                                        resetBulk();
                                        setSelectedStudents([]);
                                        setSearchQuery('');
                                    }}
                                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg font-bold transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={bulkProcessing || selectedStudents.length === 0 || (bulkData.session_type === 'Practical' && !bulkData.vehicle_id)}
                                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {bulkProcessing ? 'Booking...' : `Book ${selectedStudents.length} ${bulkData.session_type} Session(s)`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
