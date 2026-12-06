import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Save, X } from 'lucide-react';

export default function BulkTrialResultModal({ students, date, onClose }) {
    const [results, setResults] = useState(
        students.map(student => ({
            student_id: student.id,
            category_results: (student.license_categories || []).map(c => ({
                category_id: c.id,
                status: c.pivot?.status === 'pass' ? 'pass' : 'pending'
            }))
        }))
    );
    const { processing } = useForm({});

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
                                                                <button
                                                                    key={s}
                                                                    type="button"
                                                                    onClick={() => setStatus(student.id, cat.id, s)}
                                                                    className={`px-3 py-1.5 rounded-md text-[10px] font-black border-2 transition-all capitalize ${
                                                                        cr?.status === s
                                                                            ? s === 'pass' ? 'bg-emerald-600 text-white border-emerald-600'
                                                                            : s === 'fail' ? 'bg-red-600 text-white border-red-600'
                                                                            : 'bg-slate-600 text-white border-slate-600'
                                                                            : s === 'pass' ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                                                                            : s === 'fail' ? 'border-red-300 text-red-700 hover:bg-red-50'
                                                                            : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                                                                    }`}
                                                                >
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
                    <button
                        onClick={submit}
                        disabled={processing}
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold disabled:opacity-50 flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" />
                        {processing ? 'Saving...' : 'Save Results'}
                    </button>
                </div>
            </div>
        </div>
    );
}
