import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Users, Filter } from 'lucide-react';
import DeleteConfirmationModal from '@/Components/DeleteConfirmationModal';
import SessionsTable from '@/Components/Sessions/SessionsTable';
import EditGroupSessionModal from '@/Components/Sessions/EditGroupSessionModal';

const formatDate = (date) =>
    date ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '-';

const formatTime = (time) =>
    time ? new Date(`2000-01-01 ${time}`).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '-';

export default function Index({ sessions, filters, students, vehicles, instructors, theoryTasks, practicalTasks }) {
    const user = usePage().props.auth.user;
    const [dateFrom, setDateFrom] = useState(filters?.date_from || '');
    const [dateTo, setDateTo] = useState(filters?.date_to || '');
    const [statusFilter, setStatusFilter] = useState(filters?.status || '');
    const [deleteSessionId, setDeleteSessionId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudents, setSelectedStudents] = useState([]);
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

    const groupedSessions = [];
    (sessions?.data || []).forEach((session) => {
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
                sessions: [session],
            });
        }
    });

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('sessions.index'), { date_from: dateFrom || null, date_to: dateTo || null, status: statusFilter || null }, { preserveState: true, replace: true });
    };

    const handleEditGroup = (group) => {
        setEditingGroup(group);
        setEditData({
            session_ids: group.sessions.map((s) => s.id),
            student_ids: group.sessions.map((s) => s.student_id),
            session_date: group.session_date,
            start_time: group.start_time,
            end_time: group.end_time,
            instructor_id: group.instructor?.id || '',
            vehicle_id: group.vehicle?.id || '',
            task_ids: [],
            task_names: [],
        });
        setSearchQuery('');
        setSelectedStudents(group.sessions.map((s) => students.find((st) => st.id === s.student_id)).filter(Boolean));
        setShowEditGroupModal(true);
    };

    const closeEditModal = () => {
        setShowEditGroupModal(false);
        setEditingGroup(null);
        resetEdit();
        setSelectedStudents([]);
        setSearchQuery('');
    };

    const handleEditSubmit = (e) => {
        e.preventDefault();
        if (selectedStudents.length === 0) {
            alert('Please select at least one student.');
            return;
        }
        const sIds = selectedStudents.map((s) => s.id);
        setEditData('student_ids', sIds);
        putEdit(route('sessions.bulk-update'), { preserveScroll: true, data: { ...editData, student_ids: sIds }, onSuccess: closeEditModal });
    };

    const handleDeleteGroupClick = (group) => {
        setDeleteSessionId({
            id: group.sessions.map((s) => s.id),
            info: { date: formatDate(group.session_date), time: `${formatTime(group.start_time)} - ${formatTime(group.end_time)}`, student: `${group.sessions.length} student(s)` },
        });
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = () => {
        if (!deleteSessionId) return;
        setDeleting(true);
        router.delete(route('sessions.bulk-destroy'), {
            data: { session_ids: deleteSessionId.id },
            preserveScroll: true,
            onSuccess: () => { setShowDeleteModal(false); setDeleteSessionId(null); setDeleting(false); },
            onError: () => setDeleting(false),
        });
    };

    const bookButton = (
        <Link href={route('sessions.create')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold shadow-xs">
            <Users className="w-3.5 h-3.5" />
            <span>Book Session</span>
        </Link>
    );

    const fCls = 'w-full px-2 sm:px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] sm:text-xs text-slate-900';
    const lCls = 'hidden sm:block text-[11px] font-bold text-slate-600 mb-1';

    return (
        <AuthenticatedLayout
            pageTitle="Sessions"
            pageSubtitle="Schedule and track theory & practical driving sessions"
            headerActions={bookButton}
        >
            <Head title="Sessions" />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <form onSubmit={handleFilter} className="p-2.5 sm:p-4 grid grid-cols-7 sm:grid-cols-4 gap-1.5 sm:gap-2.5 items-end">
                        <div className="col-span-2 sm:col-span-1">
                            <label htmlFor="date_from" className={lCls}>From Date</label>
                            <input type="date" id="date_from" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={fCls} />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label htmlFor="date_to" className={lCls}>To Date</label>
                            <input type="date" id="date_to" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={fCls} />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <label htmlFor="status" className={lCls}>Status</label>
                            <select id="status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={fCls}>
                                <option value="">Status</option>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Completed">Completed</option>
                                <option value="Canceled">Canceled</option>
                            </select>
                        </div>
                        <div className="col-span-1">
                            <button type="submit" title="Filter" className="w-full px-2 sm:px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs inline-flex items-center justify-center gap-1.5">
                                <Filter className="w-3.5 h-3.5" /><span className="hidden sm:inline">Filter</span>
                            </button>
                        </div>
                    </form>
                </div>

                <SessionsTable groupedSessions={groupedSessions} sessions={sessions} user={user} formatDate={formatDate} formatTime={formatTime} onEditGroup={handleEditGroup} onDeleteGroup={handleDeleteGroupClick} />
            </div>

            <EditGroupSessionModal show={showEditGroupModal} editingGroup={editingGroup} editData={editData} setEditData={setEditData} editErrors={editErrors} editProcessing={editProcessing} instructors={instructors} vehicles={vehicles} theoryTasks={theoryTasks} practicalTasks={practicalTasks} students={students} selectedStudents={selectedStudents} setSelectedStudents={setSelectedStudents} searchQuery={searchQuery} setSearchQuery={setSearchQuery} onClose={closeEditModal} onSubmit={handleEditSubmit} />
            <DeleteConfirmationModal isOpen={showDeleteModal} onClose={() => { setShowDeleteModal(false); setDeleteSessionId(null); }} onConfirm={handleConfirmDelete} title="Delete Session" message={`Are you sure you want to delete the session on ${deleteSessionId?.info?.date} at ${deleteSessionId?.info?.time} for ${deleteSessionId?.info?.student}?`} itemName="session" processing={deleting} />
        </AuthenticatedLayout>
    );
}
