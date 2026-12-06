import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, GraduationCap, History, Plus, Save, XCircle } from 'lucide-react';
import AssignModal from '@/Components/ExamTrial/AssignModal';

const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function WrittenExamPage({ selectedDate, activeStudents = [], examStudents = [], examHistory = [] }) {
    const { props } = usePage();
    const user = props?.auth?.user;
    const isAdmin = Boolean(user?.is_admin || user?.is_owner || user?.is_manager || user?.role === 'staff');

    const [date, setDate] = useState(selectedDate);
    const [showAssign, setShowAssign] = useState(false);
    const [draftResults, setDraftResults] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const initial = {};
        examStudents.forEach((st) => {
            initial[st.id] = 'Pending';
        });
        setDraftResults(initial);
    }, [examStudents, selectedDate]);

    const navigate = (d) => {
        router.get(route('exam-trials.written'), { date: d }, { preserveScroll: true });
    };

    const shiftDay = (delta) => {
        const d = new Date(date);
        d.setDate(d.getDate() + delta);
        const s = d.toISOString().split('T')[0];
        setDate(s);
        navigate(s);
    };

    const setStudentDraft = (studentId, status) => {
        setDraftResults((prev) => ({ ...prev, [studentId]: status }));
    };

    const markedCount = Object.values(draftResults).filter((s) => s === 'Passed' || s === 'Failed').length;

    const handleSaveResults = () => {
        const results = Object.entries(draftResults)
            .filter(([, status]) => status === 'Passed' || status === 'Failed')
            .map(([studentId, status]) => ({ student_id: Number(studentId), status }));

        if (results.length === 0) return;

        setSaving(true);
        router.post(
            route('exam-trials.mark-bulk-exam'),
            { date, results },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
            }
        );
    };

    const passedHistoryCount = examHistory.filter((h) => h.status === 'Passed').length;
    const failedHistoryCount = examHistory.filter((h) => h.status === 'Failed').length;

    const headerActions = (
        <div className="flex flex-wrap items-center gap-2">
            <Link
                href={route('exam-trials.practical', { date })}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold transition"
            >
                Practical Trials
            </Link>
            {isAdmin && (
                <button
                    onClick={() => setShowAssign(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition"
                >
                    <Plus className="w-3.5 h-3.5" /> Schedule Written Exam
                </button>
            )}
        </div>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Written Exams"
            pageSubtitle="Date-wise written exam schedule, Pending/Pass/Fail marking & exam history"
            headerActions={headerActions}
        >
            <Head title="Written Exams" />

            {showAssign && (
                <AssignModal
                    type="exam"
                    students={activeStudents}
                    selectedDate={date}
                    onClose={() => setShowAssign(false)}
                />
            )}

            <div className="space-y-5">
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
                    <button onClick={() => shiftDay(-1)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition shrink-0">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Exam Date</span>
                        <span className="text-sm sm:text-base font-black text-slate-900">{formatDate(date)}</span>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => { setDate(e.target.value); navigate(e.target.value); }}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-indigo-600 font-bold cursor-pointer outline-none bg-slate-50"
                        />
                    </div>
                    <button onClick={() => shiftDay(1)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition shrink-0">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                                <GraduationCap className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-sm font-black text-slate-900">Scheduled Written Exam Candidates</h2>
                                <p className="text-xs text-slate-500">{examStudents.length} pending candidate(s) on {formatDate(date)}</p>
                            </div>
                        </div>
                        {isAdmin && examStudents.length > 0 && (
                            <button
                                type="button"
                                disabled={markedCount === 0 || saving}
                                onClick={handleSaveResults}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition"
                            >
                                <Save className="w-3.5 h-3.5" />
                                <span>{saving ? 'Saving...' : `Save Results (${markedCount})`}</span>
                            </button>
                        )}
                    </div>

                    {examStudents.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200 text-xs">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Student</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Index</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Attempt</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Selected Status</th>
                                        <th className="px-4 py-3 text-right font-bold text-slate-500 uppercase">Mark Result</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {examStudents.map((st) => {
                                        const draft = draftResults[st.id] || 'Pending';
                                        return (
                                            <tr key={st.id} className="hover:bg-slate-50">
                                                <td className="px-4 py-3 font-bold text-slate-900">
                                                    <Link href={route('students.show', { student: st.id, tab: 'written_exam' })} className="text-indigo-600 hover:underline">
                                                        {st.full_name}
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-3 text-slate-600 font-semibold">{st.index_number || '—'}</td>
                                                <td className="px-4 py-3 text-slate-600">#{(st.exam_attempt_number || 0) + 1}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                        draft === 'Passed'
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : draft === 'Failed'
                                                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                    }`}>
                                                        {draft}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right space-x-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setStudentDraft(st.id, 'Pending')}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition border ${
                                                            draft === 'Pending'
                                                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                                        }`}
                                                    >
                                                        <Clock className="w-3.5 h-3.5" /> Pending
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setStudentDraft(st.id, 'Passed')}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition border ${
                                                            draft === 'Passed'
                                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                                : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                                                        }`}
                                                    >
                                                        <CheckCircle2 className="w-3.5 h-3.5" /> Pass
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setStudentDraft(st.id, 'Failed')}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-bold transition border ${
                                                            draft === 'Failed'
                                                                ? 'bg-rose-600 text-white border-rose-600'
                                                                : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                                                        }`}
                                                    >
                                                        <XCircle className="w-3.5 h-3.5" /> Fail
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-10 text-center text-xs text-slate-500">
                            No pending written exam candidates scheduled for {formatDate(date)}.
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                                <History className="w-4 h-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-slate-900">Exam History — {formatDate(date)}</h3>
                                <p className="text-xs text-slate-500">All students who sat the written exam on this date</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold">
                            <span className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-800">Total: {examHistory.length}</span>
                            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">Passed: {passedHistoryCount}</span>
                            <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700">Failed: {failedHistoryCount}</span>
                        </div>
                    </div>

                    {examHistory.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200 text-xs">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Student</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Index</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Attempt</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Result</th>
                                        <th className="px-4 py-3 text-left font-bold text-slate-500 uppercase">Recorded By</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                    {examHistory.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50">
                                            <td className="px-4 py-3 font-bold">
                                                {item.student ? (
                                                    <Link href={route('students.show', { student: item.student.id, tab: 'written_exam' })} className="text-indigo-600 hover:underline">
                                                        {item.student.full_name}
                                                    </Link>
                                                ) : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-slate-600 font-semibold">{item.student?.index_number || '—'}</td>
                                            <td className="px-4 py-3 text-slate-600">#{item.attempt_number}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                                    item.status === 'Passed'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                                                }`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-500">{item.notes || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="py-10 text-center text-xs text-slate-500">
                            No exam results recorded on {formatDate(date)} yet.
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
