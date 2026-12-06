import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { CalendarPlus, Car, CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, Plus, RotateCcw, XCircle } from 'lucide-react';
import AssignModal from '@/Components/ExamTrial/AssignModal';
import BulkTrialResultModal from '@/Components/ExamTrial/BulkTrialResultModal';

const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function PracticalTrialPage({ selectedDate, activeStudents = [], trialStudents = [], failedTrialStudents = [] }) {
    const { props } = usePage();
    const user = props?.auth?.user;
    const isAdmin = Boolean(user?.is_admin || user?.is_owner || user?.is_manager || user?.role === 'staff');

    const [date, setDate] = useState(selectedDate);
    const [showAssign, setShowAssign] = useState(false);
    const [showBulkResult, setShowBulkResult] = useState(false);
    const [nextTrialDate, setNextTrialDate] = useState('');

    const navigate = (d) => {
        router.get(route('exam-trials.practical'), { date: d }, { preserveScroll: true });
    };

    const shiftDay = (delta) => {
        const d = new Date(date);
        d.setDate(d.getDate() + delta);
        const s = d.toISOString().split('T')[0];
        setDate(s);
        navigate(s);
    };

    const markCategoryResult = (studentId, categoryId, status) => {
        router.post(
            route('exam-trials.mark-trial'),
            {
                student_id: studentId,
                date,
                category_results: [{ category_id: categoryId, status }],
            },
            { preserveScroll: true }
        );
    };

    const autoAssignRetake = (studentIds) => {
        if (!nextTrialDate || studentIds.length === 0) return;
        router.post(
            route('exam-trials.assign-trial'),
            { date: nextTrialDate, student_ids: studentIds },
            { preserveScroll: true }
        );
    };

    const headerActions = (
        <div className="flex flex-wrap items-center gap-2">
            <Link
                href={route('exam-trials.written', { date })}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold transition"
            >
                Written Exams
            </Link>
            {isAdmin && (
                <>
                    <button
                        onClick={() => setShowAssign(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition"
                    >
                        <Plus className="w-3.5 h-3.5" /> Schedule Practical Trial
                    </button>
                    {trialStudents.length > 0 && (
                        <button
                            onClick={() => setShowBulkResult(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold shadow-xs transition"
                        >
                            <ClipboardCheck className="w-3.5 h-3.5" /> Bulk Mark Results
                        </button>
                    )}
                </>
            )}
        </div>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Practical Trials"
            pageSubtitle="Date-wise practical trial schedule, category Pass/Fail & retake assignment"
            headerActions={headerActions}
        >
            <Head title="Practical Trials" />

            {showAssign && (
                <AssignModal
                    type="trial"
                    students={activeStudents}
                    selectedDate={date}
                    onClose={() => setShowAssign(false)}
                />
            )}
            {showBulkResult && (
                <BulkTrialResultModal
                    students={trialStudents}
                    date={date}
                    onClose={() => setShowBulkResult(false)}
                />
            )}

            <div className="space-y-5">
                <div className="bg-white rounded-2xl shadow-xs border border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
                    <button onClick={() => shiftDay(-1)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition shrink-0">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Trial Date</span>
                        <span className="text-sm sm:text-base font-black text-slate-900">{formatDate(date)}</span>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => { setDate(e.target.value); navigate(e.target.value); }}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-emerald-600 font-bold cursor-pointer outline-none bg-slate-50"
                        />
                    </div>
                    <button onClick={() => shiftDay(1)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition shrink-0">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="px-5 py-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                            <Car className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-sm font-black text-slate-900">Scheduled Practical Trial Candidates</h2>
                            <p className="text-xs text-slate-500">{trialStudents.length} student(s) on {formatDate(date)}</p>
                        </div>
                    </div>

                    {trialStudents.length > 0 ? (
                        <div className="divide-y divide-slate-100">
                            {trialStudents.map((st) => (
                                <div key={st.id} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Link href={route('students.show', { student: st.id, tab: 'trial' })} className="text-sm font-extrabold text-indigo-600 hover:underline">
                                                {st.full_name}
                                            </Link>
                                            <span className="text-xs text-slate-500 font-semibold">({st.index_number || 'No Index'})</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {(st.license_categories || []).map((cat) => {
                                            const status = cat.status || 'pending';
                                            return (
                                                <div key={cat.id} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                                                    <span className="font-black text-slate-800">{cat.letter}</span>
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                        status === 'pass'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : status === 'fail'
                                                                ? 'bg-rose-100 text-rose-700'
                                                                : 'bg-amber-100 text-amber-700'
                                                    }`}>
                                                        {status}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => markCategoryResult(st.id, cat.id, 'pass')}
                                                        className="p-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                                                        title="Mark Pass"
                                                    >
                                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => markCategoryResult(st.id, cat.id, 'fail')}
                                                        className="p-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white"
                                                        title="Mark Fail"
                                                    >
                                                        <XCircle className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="py-12 text-center text-xs text-slate-500">
                            No practical trials scheduled for {formatDate(date)}.
                        </div>
                    )}
                </div>

                {isAdmin && failedTrialStudents.length > 0 && (
                    <div className="bg-white rounded-2xl border border-rose-200 shadow-xs p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                                    <RotateCcw className="w-4 h-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-extrabold text-slate-900">Failed Trials — Auto-Assign Retake Date</h3>
                                    <p className="text-xs text-slate-500">{failedTrialStudents.length} student(s) with failed trial categories</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="date"
                                    value={nextTrialDate}
                                    onChange={(e) => setNextTrialDate(e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                                />
                                <button
                                    type="button"
                                    disabled={!nextTrialDate}
                                    onClick={() => autoAssignRetake(failedTrialStudents.map((s) => s.id))}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold"
                                >
                                    <CalendarPlus className="w-3.5 h-3.5" /> Assign All Retakes
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {failedTrialStudents.map((st) => (
                                <div key={st.id} className="p-3 rounded-xl bg-rose-50/50 border border-rose-100 flex items-center justify-between gap-2 text-xs">
                                    <div>
                                        <p className="font-bold text-slate-900">{st.full_name}</p>
                                        <p className="text-[11px] text-slate-500">Index: {st.index_number || '—'}</p>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={!nextTrialDate}
                                        onClick={() => autoAssignRetake([st.id])}
                                        className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 font-bold hover:bg-rose-100 disabled:opacity-50"
                                    >
                                        Assign
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
