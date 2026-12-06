import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Car, CheckCircle2, Plus, XCircle } from 'lucide-react';

const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function PracticeSessionsPage({ sessions, filters = {}, vehicles = [], instructors = [] }) {
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');
    const [status, setStatus] = useState(filters.status || '');
    const [vehicleId, setVehicleId] = useState(filters.vehicle_id || '');
    const [instructorId, setInstructorId] = useState(filters.instructor_id || '');

    const applyFilters = (e) => {
        e?.preventDefault();
        router.get(route('sessions.practice'), {
            date_from: dateFrom || undefined,
            date_to: dateTo || undefined,
            status: status || undefined,
            vehicle_id: vehicleId || undefined,
            instructor_id: instructorId || undefined,
        }, { preserveState: true, preserveScroll: true });
    };

    const markAttendance = (sessionId, isPresent) => {
        router.patch(route('sessions.update', sessionId), { is_present: isPresent }, { preserveScroll: true });
    };

    const headerActions = (
        <div className="flex flex-wrap items-center gap-2">
            <Link
                href={route('sessions.theory')}
                className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold"
            >
                Theory Lessons
            </Link>
            <Link
                href={route('sessions.create', { type: 'Practical' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs"
            >
                <Plus className="w-3.5 h-3.5" /> New Practice Lesson
            </Link>
        </div>
    );

    const rows = sessions?.data || [];

    return (
        <AuthenticatedLayout
            pageTitle="Practice Lessons"
            pageSubtitle="Manage practical driving lessons & auto-sync student training logbook and DSR"
            headerActions={headerActions}
        >
            <Head title="Practice Lessons" />

            <div className="space-y-4">
                <form onSubmit={applyFilters} className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-6 gap-3">
                    <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                    <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
                    <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs">
                        <option value="">All Statuses</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Canceled">Canceled</option>
                    </select>
                    <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs">
                        <option value="">All Vehicles</option>
                        {vehicles.map((v) => <option key={v.id} value={v.id}>{v.vehicle_number}</option>)}
                    </select>
                    <select value={instructorId} onChange={(e) => setInstructorId(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs">
                        <option value="">All Instructors</option>
                        {instructors.map((inst) => <option key={inst.id} value={inst.id}>{inst.name}</option>)}
                    </select>
                    <button type="submit" className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold">
                        Filter
                    </button>
                </form>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                            <Car className="w-4 h-4" />
                        </div>
                        <div>
                            <h2 className="text-sm font-black text-slate-900">Practice Lesson Records</h2>
                            <p className="text-xs text-slate-500">Marking Present automatically updates student logbook, practical tasks &amp; DSR</p>
                        </div>
                    </div>

                    {rows.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200 text-xs">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Date &amp; Time</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Student</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Vehicle</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Instructor</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Status</th>
                                        <th className="px-4 py-3 text-right font-bold text-slate-500 uppercase">Attendance</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {rows.map((s) => (
                                        <tr key={s.id} className="hover:bg-slate-50">
                                            <td className="px-4 py-3 font-semibold text-slate-900">
                                                {formatDate(s.session_date)}
                                                <div className="text-[11px] text-slate-500">{s.start_time} - {s.end_time}</div>
                                            </td>
                                            <td className="px-4 py-3 font-bold">
                                                {s.student ? (
                                                    <Link href={route('students.show', { student: s.student.id, tab: 'trial' })} className="text-indigo-600 hover:underline">
                                                        {s.student.full_name}
                                                    </Link>
                                                ) : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-slate-700 font-semibold">{s.vehicle?.vehicle_number || '—'}</td>
                                            <td className="px-4 py-3 text-slate-600">{s.instructor?.name || '—'}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                    s.is_present
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-slate-100 text-slate-700'
                                                }`}>
                                                    {s.is_present ? 'Present' : (s.status || 'Scheduled')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right space-x-2">
                                                <button
                                                    type="button"
                                                    onClick={() => markAttendance(s.id, true)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                                                >
                                                    <CheckCircle2 className="w-3.5 h-3.5" /> Present
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => markAttendance(s.id, false)}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold"
                                                >
                                                    <XCircle className="w-3.5 h-3.5" /> Absent
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-12 text-center text-xs text-slate-500">No practice lessons found.</div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
