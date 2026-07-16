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

export default function Index({ sessions, filters, students, vehicles, instructors }) {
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
    
    // Bulk booking form
    const { data: bulkData, setData: setBulkData, post: postBulk, processing: bulkProcessing, errors: bulkErrors, reset: resetBulk } = useForm({
        session_type: 'Practical',
        session_date: '',
        start_time: '',
        end_time: '',
        instructor_id: '',
        vehicle_id: '',
        student_ids: [],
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
    const handleDeleteClick = (sessionId, sessionInfo) => {
        setDeleteSessionId({ id: sessionId, info: sessionInfo });
        setShowDeleteModal(true);
    };

    /**
     * Handle delete confirmation
     */
    const handleConfirmDelete = () => {
        if (!deleteSessionId) return;
        
        setDeleting(true);
        router.delete(route('sessions.destroy', deleteSessionId.id), {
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

            {/* Tabs */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden mb-6">
                <div className="border-b border-slate-200">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        <Link
                            href={route('sessions.index')}
                            className="flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-all border-indigo-500 text-slate-900"
                        >
                            <Calendar className="w-5 h-5" />
                            <span>Sessions</span>
                        </Link>
                        <Link
                            href={route('online-bookings.index')}
                            className="flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-all border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                        >
                            <Clock className="w-5 h-5" />
                            <span>Online Bookings</span>
                        </Link>
                    </nav>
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
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Student</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Session Type</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Vehicle</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Instructor</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Status</th>
                                    <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Attendance</th>
                                    <th className="px-4 md:px-6 py-3 text-right text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {sessions.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="9" className="px-4 md:px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <Calendar className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-900 font-bold text-lg mb-1">No sessions found</p>
                                                <p className="text-slate-700 text-sm">Schedule a new session to get started.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    sessions.data.map((session) => (
                                        <tr key={session.id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {formatDate(session.session_date)}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {formatTime(session.start_time)} - {formatTime(session.end_time)}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                <Link
                                                    href={route('students.show', session.student_id)}
                                                    className="text-sm font-bold text-indigo-600 hover:text-indigo-700"
                                                >
                                                    {session.student?.full_name || 'N/A'}
                                                </Link>
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${
                                                    session.session_type === 'Theory'
                                                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                                                        : 'bg-purple-100 text-purple-800 border border-purple-300'
                                                }`}>
                                                    {session.session_type || 'Practical'}
                                                </span>
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {session.session_type === 'Theory' ? 'N/A' : (session.vehicle?.vehicle_number || 'N/A')}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                                                {session.instructor?.name || 'Not Assigned'}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-bold rounded-full ${getStatusColor(session.status)}`}>
                                                    {session.status}
                                                </span>
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                                                {session.is_present === true ? (
                                                    <span className="inline-flex items-center space-x-1 px-2 py-1 text-xs font-bold rounded-full bg-green-100 text-green-800 border border-green-300">
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        <span>Present</span>
                                                    </span>
                                                ) : session.is_present === false ? (
                                                    <span className="inline-flex items-center space-x-1 px-2 py-1 text-xs font-bold rounded-full bg-red-100 text-red-800 border border-red-300">
                                                        <XCircle className="w-3 h-3" />
                                                        <span>Absent</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex px-2 py-1 text-xs font-bold rounded-full bg-gray-100 text-gray-900 border border-gray-300">
                                                        Not Marked
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 md:px-6 py-4 whitespace-nowrap text-right text-sm font-bold">
                                                <div className="flex items-center justify-end space-x-2">
                                                    {session.status === 'Scheduled' && session.is_present === null && (
                                                        <>
                                                            <button
                                                                onClick={() => markAttendance(session.id, true)}
                                                                className="inline-flex items-center space-x-1 px-3 py-1 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg border border-green-300 transition-all"
                                                            >
                                                                <CheckCircle2 className="w-3 h-3" />
                                                                <span>Present</span>
                                                            </button>
                                                            <button
                                                                onClick={() => markAttendance(session.id, false)}
                                                                className="inline-flex items-center space-x-1 px-3 py-1 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg border border-red-300 transition-all"
                                                            >
                                                                <XCircle className="w-3 h-3" />
                                                                <span>Absent</span>
                                                            </button>
                                                        </>
                                                    )}
                                                    {session.is_present !== null && (
                                                        <span className="text-xs text-slate-600">
                                                            Marked
                                                        </span>
                                                    )}
                                                    {(user?.is_super_admin || user?.is_branch_manager) && (
                                                        <button
                                                            onClick={() => handleDeleteClick(session.id, {
                                                                date: formatDate(session.session_date),
                                                                student: session.student?.full_name || 'N/A',
                                                                time: `${formatTime(session.start_time)} - ${formatTime(session.end_time)}`,
                                                            })}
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
