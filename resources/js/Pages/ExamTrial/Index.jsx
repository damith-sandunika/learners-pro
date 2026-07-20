import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    Calendar, CheckCircle, XCircle, Clock, Search, Plus, Users,
    GraduationCap, ChevronLeft, ChevronRight, AlertCircle, X, Save
} from 'lucide-react';

const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

// Status badge
const StatusBadge = ({ status }) => {
    const map = {
        pass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        fail: 'bg-red-100 text-red-700 border-red-200',
        pending: 'bg-amber-100 text-amber-700 border-amber-200',
        Passed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        Failed: 'bg-red-100 text-red-700 border-red-200',
        Pending: 'bg-amber-100 text-amber-700 border-amber-200',
    };
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold border ${map[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
            {status || 'N/A'}
        </span>
    );
};

// Assign Modal
function AssignModal({ type, students, selectedDate, onClose }) {
    const [query, setQuery] = useState('');
    const { data, setData, post, processing, errors } = useForm({
        date: selectedDate,
        student_ids: [],
    });

    const filtered = students.filter(s => {
        if (!query) return true;
        const q = query.toLowerCase();
        return s.full_name?.toLowerCase().includes(q) || s.index_number?.toLowerCase().includes(q);
    });

    const toggle = (id) => {
        if (data.student_ids.includes(id)) {
            setData('student_ids', data.student_ids.filter(i => i !== id));
        } else {
            setData('student_ids', [...data.student_ids, id]);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        const routeName = type === 'exam' ? 'exam-trials.assign-exam' : 'exam-trials.assign-trial';
        post(route(routeName), { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
                <div className={`flex items-center justify-between px-6 py-4 rounded-t-2xl ${type === 'exam' ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
                    <h3 className="text-lg font-black text-white">
                        {type === 'exam' ? '📝 Add New Exam' : '🚗 Add New Trial'}
                    </h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                <form onSubmit={submit} className="flex flex-col gap-4 p-6 overflow-y-auto">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">
                            {type === 'exam' ? 'Exam Date' : 'Trial Date'}
                        </label>
                        <input type="date" value={data.date}
                            onChange={e => setData('date', e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 font-bold text-slate-900 outline-none" required />
                        {errors.date && <p className="text-red-600 text-xs mt-1">{errors.date}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Select Students ({data.student_ids.length} selected)
                        </label>
                        <div className="relative mb-3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input type="text" placeholder="Search name or index..." value={query}
                                onChange={e => setQuery(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm font-medium outline-none focus:border-indigo-400" />
                        </div>
                        <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
                            {filtered.length === 0 && <p className="p-4 text-sm text-slate-500 text-center">No students found</p>}
                            {filtered.map(s => {
                                const sel = data.student_ids.includes(s.id);
                                return (
                                    <div key={s.id} onClick={() => toggle(s.id)}
                                        className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${sel ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}>
                                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${sel ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'}`}>
                                            {sel && <CheckCircle className="w-3 h-3 text-white" />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">{s.full_name}</p>
                                            <p className="text-xs text-slate-500">{s.index_number} · Step: {s.current_step}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        {errors.student_ids && <p className="text-red-600 text-xs mt-1">{errors.student_ids}</p>}
                    </div>

                    <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-bold text-slate-700">Cancel</button>
                        <button type="submit" disabled={processing || data.student_ids.length === 0}
                            className={`px-5 py-2 rounded-lg text-sm font-bold text-white transition-colors ${type === 'exam' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700'} disabled:opacity-50`}>
                            {processing ? 'Saving...' : 'Assign Date'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Exam Result Modal
function ExamResultModal({ student, date, onClose }) {
    const { data, setData, post, processing } = useForm({
        student_id: student.id,
        date,
        status: '',
    });
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
                <div className="flex items-center justify-between px-6 py-4 bg-indigo-600 rounded-t-2xl">
                    <h3 className="text-base font-black text-white">Mark Exam Result</h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <p className="font-bold text-slate-700">{student.full_name} <span className="text-slate-400 font-medium">({student.index_number})</span></p>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Result</label>
                        <div className="flex gap-3">
                            <button type="button" onClick={() => setData('status', 'Passed')}
                                className={`flex-1 py-3 rounded-xl font-black text-sm border-2 transition-all ${data.status === 'Passed' ? 'bg-emerald-600 text-white border-emerald-600' : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'}`}>
                                ✓ Passed
                            </button>
                            <button type="button" onClick={() => setData('status', 'Failed')}
                                className={`flex-1 py-3 rounded-xl font-black text-sm border-2 transition-all ${data.status === 'Failed' ? 'bg-red-600 text-white border-red-600' : 'border-red-300 text-red-700 hover:bg-red-50'}`}>
                                ✗ Failed
                            </button>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                        <button onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-bold">Cancel</button>
                        <button disabled={!data.status || processing}
                            onClick={() => post(route('exam-trials.mark-exam'), { preserveScroll: true, onSuccess: onClose })}
                            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold disabled:opacity-50">
                            {processing ? 'Saving...' : 'Save Result'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Trial Result Modal
function TrialResultModal({ student, date, onClose }) {
    const cats = student.license_categories || [];
    const [results, setResults] = useState(
        cats.map(c => ({ category_id: c.id, status: c.pivot?.status === 'pass' ? 'pass' : 'pending' }))
    );
    const { post, processing } = useForm({});

    const setStatus = (catId, status) => {
        setResults(results.map(r => r.category_id === catId ? { ...r, status } : r));
    };

    const submit = () => {
        router.post(route('exam-trials.mark-trial'), {
            student_id: student.id,
            date,
            category_results: results,
        }, { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between px-6 py-4 bg-emerald-600 rounded-t-2xl flex-shrink-0">
                    <h3 className="text-base font-black text-white">🚗 Mark Trial Result</h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    <p className="font-bold text-slate-700">{student.full_name} <span className="text-slate-400 font-medium">({student.index_number})</span></p>
                    {cats.length === 0 && (
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm font-bold">
                            No license categories assigned to this student.
                        </div>
                    )}
                    {cats.map(cat => {
                        const r = results.find(x => x.category_id === cat.id);
                        return (
                            <div key={cat.id} className="p-4 border border-slate-200 rounded-xl space-y-2">
                                <div className="flex items-center justify-between">
                                    <p className="font-black text-slate-900">Category {cat.letter} — {cat.name}</p>
                                    <StatusBadge status={cat.pivot?.status || 'pending'} />
                                </div>
                                <div className="flex gap-2">
                                    {['pass', 'fail', 'pending'].map(s => (
                                        <button key={s} type="button" onClick={() => setStatus(cat.id, s)}
                                            className={`flex-1 py-2 rounded-lg text-xs font-black border-2 transition-all capitalize ${
                                                r?.status === s
                                                    ? s === 'pass' ? 'bg-emerald-600 text-white border-emerald-600'
                                                    : s === 'fail' ? 'bg-red-600 text-white border-red-600'
                                                    : 'bg-slate-600 text-white border-slate-600'
                                                    : s === 'pass' ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                                                    : s === 'fail' ? 'border-red-300 text-red-700 hover:bg-red-50'
                                                    : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                                            }`}>
                                            {s === 'pass' ? '✓ Pass' : s === 'fail' ? '✗ Fail' : '— Skip'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                    <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
                        <button onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-bold">Cancel</button>
                        <button onClick={submit} disabled={processing}
                            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold disabled:opacity-50 flex items-center gap-2">
                            <Save className="w-4 h-4" />
                            {processing ? 'Saving...' : 'Save Results'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Bulk Exam Result Modal
function BulkExamResultModal({ students, date, onClose }) {
    const [results, setResults] = useState(
        students.map(s => ({ student_id: s.id, status: s.exam_status || 'Pending' }))
    );
    const { post, processing } = useForm({});

    const setStatus = (id, status) => {
        setResults(results.map(r => r.student_id === id ? { ...r, status } : r));
    };

    const submit = () => {
        router.post(route('exam-trials.mark-bulk-exam'), {
            date,
            results,
        }, { preserveScroll: true });
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between px-6 py-4 bg-indigo-600 rounded-t-2xl flex-shrink-0">
                    <h3 className="text-base font-black text-white">📝 Mark Bulk Exam Results</h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                <div className="p-6 overflow-y-auto space-y-4 bg-slate-50 flex-1">
                    {students.length === 0 ? (
                        <p className="text-center text-slate-500 font-medium">No students found.</p>
                    ) : (
                        <div className="space-y-3">
                            {students.map(student => {
                                const r = results.find(x => x.student_id === student.id);
                                return (
                                    <div key={student.id} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between shadow-sm">
                                        <div>
                                            <p className="font-bold text-slate-900">{student.full_name}</p>
                                            <p className="text-xs font-medium text-slate-500">{student.index_number}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            {['Passed', 'Failed', 'Pending'].map(s => (
                                                <button key={s} type="button" onClick={() => setStatus(student.id, s)}
                                                    className={`px-4 py-2 rounded-lg text-xs font-black border-2 transition-all capitalize ${
                                                        r?.status === s
                                                            ? s === 'Passed' ? 'bg-emerald-600 text-white border-emerald-600'
                                                            : s === 'Failed' ? 'bg-red-600 text-white border-red-600'
                                                            : 'bg-slate-600 text-white border-slate-600'
                                                            : s === 'Passed' ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                                                            : s === 'Failed' ? 'border-red-300 text-red-700 hover:bg-red-50'
                                                            : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                                                    }`}>
                                                    {s === 'Passed' ? '✓ Pass' : s === 'Failed' ? '✗ Fail' : '— Skip'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                <div className="flex justify-end gap-3 p-4 border-t border-slate-100 bg-white rounded-b-2xl flex-shrink-0">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-bold">Cancel</button>
                    <button onClick={submit} disabled={processing}
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold disabled:opacity-50 flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        {processing ? 'Saving...' : 'Save Results'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// Bulk Trial Result Modal
function BulkTrialResultModal({ students, date, onClose }) {
    const [results, setResults] = useState(
        students.map(student => ({
            student_id: student.id,
            category_results: (student.license_categories || []).map(c => ({
                category_id: c.id,
                status: c.pivot?.status === 'pass' ? 'pass' : 'pending'
            }))
        }))
    );
    const { post, processing } = useForm({});

    const setStatus = (studentId, catId, status) => {
        setResults(results.map(r => {
            if (r.student_id !== studentId) return r;
            return {
                ...r,
                category_results: r.category_results.map(cr => cr.category_id === catId ? { ...cr, status } : cr)
            };
        }));
    };

    const submit = () => {
        router.post(route('exam-trials.mark-bulk-trial'), {
            date,
            results,
        }, { preserveScroll: true });
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="flex items-center justify-between px-6 py-4 bg-emerald-600 rounded-t-2xl flex-shrink-0">
                    <h3 className="text-base font-black text-white">🚗 Mark Bulk Trial Results</h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
                </div>
                <div className="p-6 overflow-y-auto space-y-6 bg-slate-50 flex-1">
                    {students.length === 0 ? (
                        <p className="text-center text-slate-500 font-medium">No students found.</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {students.map(student => {
                                const cats = student.license_categories || [];
                                const r = results.find(x => x.student_id === student.id);
                                return (
                                    <div key={student.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                                        <div className="mb-3 pb-3 border-b border-slate-100">
                                            <p className="font-bold text-slate-900">{student.full_name}</p>
                                            <p className="text-xs font-medium text-slate-500">{student.index_number}</p>
                                        </div>
                                        {cats.length === 0 && (
                                            <p className="text-xs text-amber-600 font-bold bg-amber-50 p-2 rounded">No categories.</p>
                                        )}
                                        <div className="space-y-3 flex-1">
                                            {cats.map(cat => {
                                                const cr = r?.category_results.find(x => x.category_id === cat.id);
                                                return (
                                                    <div key={cat.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                        <span className="text-xs font-bold text-slate-700">Cat {cat.letter}</span>
                                                        <div className="flex gap-1">
                                                            {['pass', 'fail', 'pending'].map(s => (
                                                                <button key={s} type="button" onClick={() => setStatus(student.id, cat.id, s)}
                                                                    className={`px-3 py-1.5 rounded-md text-[10px] font-black border-2 transition-all capitalize ${
                                                                        cr?.status === s
                                                                            ? s === 'pass' ? 'bg-emerald-600 text-white border-emerald-600'
                                                                            : s === 'fail' ? 'bg-red-600 text-white border-red-600'
                                                                            : 'bg-slate-600 text-white border-slate-600'
                                                                            : s === 'pass' ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                                                                            : s === 'fail' ? 'border-red-300 text-red-700 hover:bg-red-50'
                                                                            : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                                                                    }`}>
                                                                    {s === 'pass' ? '✓ Pass' : s === 'fail' ? '✗ Fail' : '— Skip'}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                <div className="flex justify-end gap-3 p-4 border-t border-slate-100 bg-white rounded-b-2xl flex-shrink-0">
                    <button onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-bold">Cancel</button>
                    <button onClick={submit} disabled={processing}
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold disabled:opacity-50 flex items-center gap-2">
                        <Save className="w-4 h-4" />
                        {processing ? 'Saving...' : 'Save Results'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function ExamTrialIndex({ selectedDate, activeStudents, examStudents, trialStudents }) {
    const { props } = usePage();
    const user = props?.auth?.user;
    const [date, setDate] = useState(selectedDate);
    const [showAssign, setShowAssign] = useState(null); // 'exam' | 'trial'
    const [examResultFor, setExamResultFor] = useState(null);
    const [trialResultFor, setTrialResultFor] = useState(null);
    const [showBulkExamResult, setShowBulkExamResult] = useState(false);
    const [showBulkTrialResult, setShowBulkTrialResult] = useState(false);

    const navigate = (d) => {
        router.get(route('exam-trials.index'), { date: d }, { preserveScroll: true });
    };

    const prevDay = () => {
        const d = new Date(date); d.setDate(d.getDate() - 1);
        const s = d.toISOString().split('T')[0];
        setDate(s); navigate(s);
    };
    const nextDay = () => {
        const d = new Date(date); d.setDate(d.getDate() + 1);
        const s = d.toISOString().split('T')[0];
        setDate(s); navigate(s);
    };

    const isAdmin = user?.is_admin;

    return (
        <AuthenticatedLayout>
            <Head title="Exam & Trial" />

            {/* Modals */}
            {showAssign && (
                <AssignModal type={showAssign} students={activeStudents} selectedDate={date}
                    onClose={() => setShowAssign(null)} />
            )}
            {examResultFor && (
                <ExamResultModal student={examResultFor} date={date}
                    onClose={() => setExamResultFor(null)} />
            )}
            {trialResultFor && (
                <TrialResultModal student={trialResultFor} date={date}
                    onClose={() => setTrialResultFor(null)} />
            )}
            {showBulkExamResult && (
                <BulkExamResultModal students={examStudents} date={date}
                    onClose={() => setShowBulkExamResult(false)} />
            )}
            {showBulkTrialResult && (
                <BulkTrialResultModal students={trialStudents} date={date}
                    onClose={() => setShowBulkTrialResult(false)} />
            )}

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">Exam & Trial</h1>
                        <p className="text-slate-500 text-sm font-medium mt-0.5">Manage written exams and practical trials</p>
                    </div>
                    {isAdmin && (
                        <div className="flex gap-2">
                            <button onClick={() => setShowAssign('exam')}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-sm transition-colors">
                                <Plus className="w-4 h-4" /> Add New Exam
                            </button>
                            <button onClick={() => setShowAssign('trial')}
                                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-sm transition-colors">
                                <Plus className="w-4 h-4" /> Add New Trial
                            </button>
                        </div>
                    )}
                </div>

                {/* Date Navigator */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex items-center justify-between">
                    <button onClick={prevDay} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors">
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="text-center">
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Selected Date</p>
                        <p className="text-xl font-black text-slate-900">{formatDate(date)}</p>
                        <input type="date" value={date} onChange={e => { setDate(e.target.value); navigate(e.target.value); }}
                            className="text-xs text-indigo-600 font-bold cursor-pointer outline-none bg-transparent mt-1" />
                    </div>
                    <button onClick={nextDay} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors">
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* Exam Students */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-indigo-50">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
                                    <GraduationCap className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-base font-black text-slate-900">Written Exam</h2>
                                    <p className="text-xs text-slate-500 font-medium">{examStudents?.length || 0} students scheduled</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 text-center">
                            {(!examStudents || examStudents.length === 0) ? (
                                <div className="py-8 text-center text-slate-400">
                                    <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                    <p className="text-sm font-bold">No exams scheduled for this date</p>
                                </div>
                            ) : (
                                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center space-y-4">
                                    <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-2">
                                        <Users className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-xl font-black text-slate-900">
                                        {examStudents.length} Students Assigned
                                    </h3>
                                    <p className="text-slate-500 font-medium text-sm text-center max-w-sm">
                                        A batch of {examStudents.length} students is scheduled for the written exam on {formatDate(date)}.
                                    </p>
                                    
                                    {isAdmin && (
                                        <button 
                                            onClick={() => setShowBulkExamResult(true)}
                                            className="mt-4 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all flex items-center gap-2"
                                        >
                                            <CheckCircle className="w-5 h-5" />
                                            Mark Results
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Trial Students */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-emerald-50">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
                                    <Users className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-base font-black text-slate-900">Practical Trial</h2>
                                    <p className="text-xs text-slate-500 font-medium">{trialStudents?.length || 0} students scheduled</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 text-center">
                            {(!trialStudents || trialStudents.length === 0) ? (
                                <div className="py-8 text-center text-slate-400">
                                    <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                    <p className="text-sm font-bold">No trials scheduled for this date</p>
                                </div>
                            ) : (
                                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center space-y-4">
                                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                                        <Users className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-xl font-black text-slate-900">
                                        {trialStudents.length} Students Assigned
                                    </h3>
                                    <p className="text-slate-500 font-medium text-sm text-center max-w-sm">
                                        A batch of {trialStudents.length} students is scheduled for the practical trial on {formatDate(date)}.
                                    </p>
                                    
                                    {isAdmin && (
                                        <button 
                                            onClick={() => setShowBulkTrialResult(true)}
                                            className="mt-4 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all flex items-center gap-2"
                                        >
                                            <CheckCircle className="w-5 h-5" />
                                            Mark Results
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
