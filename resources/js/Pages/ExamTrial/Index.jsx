import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Users, GraduationCap, ChevronLeft, ChevronRight } from 'lucide-react';
import AssignModal from '@/Components/ExamTrial/AssignModal';
import BulkExamResultModal from '@/Components/ExamTrial/BulkExamResultModal';
import BulkTrialResultModal from '@/Components/ExamTrial/BulkTrialResultModal';
import BatchSummaryCard from '@/Components/ExamTrial/BatchSummaryCard';

const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function ExamTrialIndex({ selectedDate, activeStudents, examStudents, trialStudents }) {
    const { props } = usePage();
    const user = props?.auth?.user;
    const [date, setDate] = useState(selectedDate);
    const [showAssign, setShowAssign] = useState(null);
    const [showBulkExamResult, setShowBulkExamResult] = useState(false);
    const [showBulkTrialResult, setShowBulkTrialResult] = useState(false);

    const navigate = (d) => {
        router.get(route('exam-trials.index'), { date: d }, { preserveScroll: true });
    };

    const shiftDay = (delta) => {
        const d = new Date(date);
        d.setDate(d.getDate() + delta);
        const s = d.toISOString().split('T')[0];
        setDate(s);
        navigate(s);
    };

    const isAdmin = Boolean(user?.is_admin || user?.is_owner || user?.is_manager || user?.role === 'staff');
    const formatted = formatDate(date);

    const headerActions = isAdmin ? (
        <>
            <button
                onClick={() => setShowAssign('exam')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
            >
                <Plus className="w-3.5 h-3.5" /> Add Exam
            </button>
            <button
                onClick={() => setShowAssign('trial')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
            >
                <Plus className="w-3.5 h-3.5" /> Add Trial
            </button>
        </>
    ) : null;

    return (
        <AuthenticatedLayout
            pageTitle="Exam & Trial"
            pageSubtitle="Manage written exams and practical driving trials"
            headerActions={headerActions}
        >
            <Head title="Exam & Trial" />

            {showAssign && (
                <AssignModal
                    type={showAssign}
                    students={activeStudents}
                    selectedDate={date}
                    onClose={() => setShowAssign(null)}
                />
            )}
            {showBulkExamResult && (
                <BulkExamResultModal
                    students={examStudents}
                    date={date}
                    onClose={() => setShowBulkExamResult(false)}
                />
            )}
            {showBulkTrialResult && (
                <BulkTrialResultModal
                    students={trialStudents}
                    date={date}
                    onClose={() => setShowBulkTrialResult(false)}
                />
            )}

            <div className="space-y-4">
                <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-3 flex items-center justify-between">
                    <button onClick={() => shiftDay(-1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="text-center">
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Selected Date</p>
                        <p className="text-base font-black text-slate-900">{formatted}</p>
                        <input
                            type="date"
                            value={date}
                            onChange={e => { setDate(e.target.value); navigate(e.target.value); }}
                            className="text-xs text-indigo-600 font-bold cursor-pointer outline-none bg-transparent mt-0.5"
                        />
                    </div>
                    <button onClick={() => shiftDay(1)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <BatchSummaryCard
                        title="Written Exam"
                        emptyText="No exams scheduled for this date"
                        batchNoun="written exam"
                        students={examStudents}
                        dateFormatted={formatted}
                        icon={GraduationCap}
                        theme="indigo"
                        isAdmin={isAdmin}
                        onMarkResults={() => setShowBulkExamResult(true)}
                    />
                    <BatchSummaryCard
                        title="Practical Trial"
                        emptyText="No trials scheduled for this date"
                        batchNoun="practical trial"
                        students={trialStudents}
                        dateFormatted={formatted}
                        icon={Users}
                        theme="emerald"
                        isAdmin={isAdmin}
                        onMarkResults={() => setShowBulkTrialResult(true)}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
