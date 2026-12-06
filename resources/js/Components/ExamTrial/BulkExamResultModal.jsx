import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Save, X } from 'lucide-react';

export default function BulkExamResultModal({ students, date, onClose }) {
    const [results, setResults] = useState(
        students.map(s => ({ student_id: s.id, status: s.exam_status || 'Pending' }))
    );
    const { processing } = useForm({});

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
                                                <button
                                                    key={s}
                                                    type="button"
                                                    onClick={() => setStatus(student.id, s)}
                                                    className={`px-4 py-2 rounded-lg text-xs font-black border-2 transition-all capitalize ${
                                                        r?.status === s
                                                            ? s === 'Passed' ? 'bg-emerald-600 text-white border-emerald-600'
                                                            : s === 'Failed' ? 'bg-red-600 text-white border-red-600'
                                                            : 'bg-slate-600 text-white border-slate-600'
                                                            : s === 'Passed' ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                                                            : s === 'Failed' ? 'border-red-300 text-red-700 hover:bg-red-50'
                                                            : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                                                    }`}
                                                >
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
                    <button
                        onClick={submit}
                        disabled={processing}
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold disabled:opacity-50 flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" />
                        {processing ? 'Saving...' : 'Save Results'}
                    </button>
                </div>
            </div>
        </div>
    );
}
