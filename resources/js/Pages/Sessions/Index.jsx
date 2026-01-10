/**
 * Sessions Index Page
 * 
 * Displays a list of all practical sessions with filters and attendance tracking.
 * 
 * @package Resources\JS\Pages\Sessions
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Calendar, Clock, GraduationCap, Car, User, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import DeleteConfirmationModal from '@/Components/DeleteConfirmationModal';

export default function Index({ sessions, filters }) {
    const user = usePage().props.auth.user;
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [deleteSessionId, setDeleteSessionId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);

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
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-slate-900">
                        Practical Sessions
                    </h2>
                    <Link
                        href={route('sessions.create')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Book Session</span>
                    </Link>
                </div>
            }
        >
            <Head title="Sessions" />

            <div className="space-y-6">
                {/* Filter Section */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                    <form onSubmit={handleFilter} className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div>
                                <label htmlFor="date_from" className="block text-sm font-medium text-slate-900 mb-2">
                                    From Date
                                </label>
                                <input
                                    type="date"
                                    id="date_from"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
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
                                    className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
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
                                    className="w-full px-4 py-2 bg-white/40 backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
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
                                    className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                                >
                                    Filter
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Sessions Table */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Time</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Student</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Vehicle</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Instructor</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Attendance</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-900 uppercase tracking-wider font-bold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white/40 divide-y divide-slate-200">
                                {sessions.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <Calendar className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-700 font-medium text-lg mb-1">No sessions found</p>
                                                <p className="text-slate-600 text-sm">Schedule a new practical session to get started.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    sessions.data.map((session) => (
                                        <tr key={session.id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                                {formatDate(session.session_date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                {formatTime(session.start_time)} - {formatTime(session.end_time)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Link
                                                    href={route('students.show', session.student_id)}
                                                    className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                                                >
                                                    {session.student?.full_name || 'N/A'}
                                                </Link>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                {session.vehicle?.vehicle_number || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">
                                                {session.instructor?.name || 'Not Assigned'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(session.status)}`}>
                                                    {session.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {session.is_present === true ? (
                                                    <span className="inline-flex items-center space-x-1 px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-300">
                                                        <CheckCircle2 className="w-3 h-3" />
                                                        <span>Present</span>
                                                    </span>
                                                ) : session.is_present === false ? (
                                                    <span className="inline-flex items-center space-x-1 px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 border border-red-300">
                                                        <XCircle className="w-3 h-3" />
                                                        <span>Absent</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 border border-gray-300">
                                                        Not Marked
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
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
                                                    ? 'bg-indigo-600 text-white shadow-lg'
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
        </AuthenticatedLayout>
    );
}
