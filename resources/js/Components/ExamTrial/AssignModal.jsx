import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { CheckCircle, Search, X } from 'lucide-react';

export default function AssignModal({ type, students, selectedDate, onClose }) {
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
                        <input
                            type="date"
                            value={data.date}
                            onChange={e => setData('date', e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-300 focus:border-indigo-500 font-bold text-slate-900 outline-none"
                            required
                        />
                        {errors.date && <p className="text-red-600 text-xs mt-1">{errors.date}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">
                            Select Students ({data.student_ids.length} selected)
                        </label>
                        <div className="relative mb-3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search name or index..."
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm font-medium outline-none focus:border-indigo-400"
                            />
                        </div>
                        <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100">
                            {filtered.length === 0 && <p className="p-4 text-sm text-slate-500 text-center">No students found</p>}
                            {filtered.map(s => {
                                const sel = data.student_ids.includes(s.id);
                                return (
                                    <div
                                        key={s.id}
                                        onClick={() => toggle(s.id)}
                                        className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${sel ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                                    >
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
                        <button
                            type="submit"
                            disabled={processing || data.student_ids.length === 0}
                            className={`px-5 py-2 rounded-lg text-sm font-bold text-white transition-colors ${type === 'exam' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700'} disabled:opacity-50`}
                        >
                            {processing ? 'Saving...' : 'Assign Date'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
