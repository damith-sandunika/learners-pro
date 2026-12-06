import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { BookOpen, ArrowLeft } from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: '',
        explanation: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('questions.store'), { preserveScroll: true });
    };

    const backLink = (
        <Link
            href={route('questions.index')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all"
        >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Questions</span>
        </Link>
    );

    const fieldCls = 'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none';

    return (
        <AuthenticatedLayout
            pageTitle="Add Question"
            pageSubtitle="Add a new theory quiz question to the question bank"
            headerActions={backLink}
        >
            <Head title="Add Question" />

            <div className="max-w-4xl mx-auto">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-6">
                    <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xs shrink-0">
                            <BookOpen className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm font-extrabold text-slate-900">Question Information</h3>
                            <p className="text-xs text-slate-500">Add a new theory quiz question</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="question_text" className="block text-sm font-bold text-slate-900 mb-2">
                                Question Text <span className="text-red-600">*</span>
                            </label>
                            <textarea
                                id="question_text"
                                value={data.question_text}
                                onChange={(e) => setData('question_text', e.target.value)}
                                rows={4}
                                className={`${fieldCls} resize-none`}
                                placeholder="Enter the question text..."
                                required
                            />
                            {errors.question_text && <p className="mt-1 text-sm text-red-600">{errors.question_text}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {['A', 'B', 'C', 'D'].map((opt) => {
                                const key = `option_${opt.toLowerCase()}`;
                                return (
                                    <div key={opt}>
                                        <label htmlFor={key} className="block text-sm font-bold text-slate-900 mb-2">
                                            Option {opt} <span className="text-red-600">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id={key}
                                            value={data[key]}
                                            onChange={(e) => setData(key, e.target.value)}
                                            className={fieldCls}
                                            placeholder={`Enter option ${opt}`}
                                            required
                                        />
                                        {errors[key] && <p className="mt-1 text-sm text-red-600">{errors[key]}</p>}
                                    </div>
                                );
                            })}
                        </div>

                        <div>
                            <label htmlFor="correct_option" className="block text-sm font-bold text-slate-900 mb-2">
                                Correct Answer <span className="text-red-600">*</span>
                            </label>
                            <select
                                id="correct_option"
                                value={data.correct_option}
                                onChange={(e) => setData('correct_option', e.target.value)}
                                className={fieldCls}
                                required
                            >
                                <option value="">Select Correct Option</option>
                                {['A', 'B', 'C', 'D'].map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            {errors.correct_option && <p className="mt-1 text-sm text-red-600">{errors.correct_option}</p>}
                        </div>

                        <div>
                            <label htmlFor="explanation" className="block text-sm font-bold text-slate-900 mb-2">Explanation (Optional)</label>
                            <textarea
                                id="explanation"
                                value={data.explanation}
                                onChange={(e) => setData('explanation', e.target.value)}
                                rows={3}
                                className={`${fieldCls} resize-none`}
                                placeholder="Optional explanation for the correct answer..."
                            />
                            {errors.explanation && <p className="mt-1 text-sm text-red-600">{errors.explanation}</p>}
                        </div>

                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link href={route('questions.index')} className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40">
                                Cancel
                            </Link>
                            <button type="submit" disabled={processing} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">
                                {processing ? 'Adding...' : 'Add Question'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
