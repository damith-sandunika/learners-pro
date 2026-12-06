import { Link, router } from '@inertiajs/react';
import { Calendar, Check, CheckCheck, Trash2, X } from 'lucide-react';

const getStatusColor = (status) => {
    const colors = {
        Scheduled: 'bg-blue-100 text-blue-800 border border-blue-200',
        Completed: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
        Canceled: 'bg-rose-100 text-rose-800 border border-rose-200',
    };
    return colors[status] || colors.Scheduled;
};

export default function SessionsTable({
    groupedSessions,
    sessions,
    user,
    formatDate,
    formatTime,
    onEditGroup,
    onDeleteGroup,
}) {
    const canManage = Boolean(
        user?.is_admin || user?.is_owner || user?.is_manager || user?.role === 'staff' || user?.is_instructor
    );

    const toggleAttendance = (session) => {
        router.put(route('sessions.update', session.id), {
            is_present: session.is_present !== true,
        }, { preserveScroll: true });
    };

    const markAllPresent = (group) => {
        router.post(route('sessions.bulk-attendance'), {
            session_ids: group.sessions.map((s) => s.id),
            is_present: true,
        }, { preserveScroll: true });
    };

    return (
        <div className="rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-xs">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-3 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">Date &amp; Time</th>
                            <th className="px-3 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">Type</th>
                            <th className="px-3 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">Vehicle / Instructor</th>
                            <th className="px-3 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">1-Click Attendance (Updates DSR-02 &amp; 03)</th>
                            <th className="px-3 py-2.5 text-left text-[11px] font-bold text-slate-600 uppercase">Status</th>
                            <th className="px-3 py-2.5 text-right text-[11px] font-bold text-slate-600 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-100">
                        {groupedSessions.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-4 py-10 text-center">
                                    <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                                    <p className="text-slate-800 font-bold text-sm">No sessions found</p>
                                    <p className="text-slate-500 text-xs">Schedule a new session to get started.</p>
                                </td>
                            </tr>
                        ) : (
                            groupedSessions.map((group) => (
                                <tr key={group.key} className="hover:bg-slate-50/70 transition-colors">
                                    <td className="px-3 py-2.5 whitespace-nowrap">
                                        <div className="font-bold text-slate-900">{formatDate(group.session_date)}</div>
                                        <div className="text-[11px] text-slate-500">{formatTime(group.start_time)} - {formatTime(group.end_time)}</div>
                                    </td>
                                    <td className="px-3 py-2.5 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                            group.session_type === 'Theory'
                                                ? 'bg-blue-100 text-blue-800'
                                                : 'bg-purple-100 text-purple-800'
                                        }`}>
                                            {group.session_type || 'Practical'}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2.5 whitespace-nowrap">
                                        <div className="font-semibold text-slate-800">
                                            {group.session_type === 'Theory' ? 'Classroom' : (group.vehicle?.vehicle_number || 'N/A')}
                                        </div>
                                        <div className="text-[11px] text-slate-500">{group.instructor?.name || 'Unassigned'}</div>
                                    </td>
                                    <td className="px-3 py-2.5">
                                        <div className="flex flex-wrap gap-1.5">
                                            {group.sessions.map((s) => (
                                                <button
                                                    key={s.id}
                                                    type="button"
                                                    disabled={!canManage}
                                                    onClick={() => toggleAttendance(s)}
                                                    title="Click to toggle Present / Absent"
                                                    className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full border transition-all ${
                                                        s.is_present === true
                                                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                                                            : s.is_present === false
                                                                ? 'bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200'
                                                                : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-blue-50'
                                                    }`}
                                                >
                                                    {s.is_present === true ? <Check className="w-3 h-3" /> : s.is_present === false ? <X className="w-3 h-3" /> : null}
                                                    <span>{s.student?.full_name?.split(' ')[0] || 'Student'}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2.5 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-0.5 text-[11px] font-bold rounded-full ${getStatusColor(group.status)}`}>
                                            {group.status}
                                        </span>
                                    </td>
                                    <td className="px-3 py-2.5 whitespace-nowrap text-right">
                                        <div className="inline-flex items-center gap-1.5">
                                            {canManage && (
                                                <button
                                                    type="button"
                                                    onClick={() => markAllPresent(group)}
                                                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200"
                                                    title="Mark entire group Present"
                                                >
                                                    <CheckCheck className="w-3 h-3" />
                                                    <span>All Present</span>
                                                </button>
                                            )}
                                            {canManage && (
                                                <button
                                                    type="button"
                                                    onClick={() => onEditGroup(group)}
                                                    className="px-2 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200"
                                                >
                                                    Edit
                                                </button>
                                            )}
                                            {(user?.is_admin || user?.is_owner || user?.is_manager) && (
                                                <button
                                                    type="button"
                                                    onClick={() => onDeleteGroup(group)}
                                                    className="p-1 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200"
                                                    title="Delete Group"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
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

            {sessions.links && sessions.links.length > 3 && (
                <div className="px-4 py-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                    <div className="text-slate-600 font-medium">
                        Showing {sessions.from} to {sessions.to} of {sessions.total} results
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {sessions.links.map((link, index) => (
                            <Link
                                key={index}
                                href={link.url || '#'}
                                className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                                    link.active ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-700 border border-slate-200'
                                } ${!link.url ? 'opacity-40 pointer-events-none' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
