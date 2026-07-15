/**
 * Questions Create Page
 * 
 * Form for adding a new theory quiz question.
 * 
 * @package Resources\JS\Pages\Questions
 */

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

    /**
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('questions.store'), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Add Question" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Add Question</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Add Question</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('questions.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Questions</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('questions.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Questions</span>
                    </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Question Information</h3>
                            <p className="text-sm text-slate-700">Add a new theory quiz question</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Question Text */}
                        <div>
                            <label htmlFor="question_text" className="block text-sm font-bold text-slate-900 mb-2">
                                Question Text <span className="text-red-600">*</span>
                            </label>
                            <textarea
                                id="question_text"
                                value={data.question_text}
                                onChange={(e) => setData('question_text', e.target.value)}
                                rows={4}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm resize-none"
                                placeholder="Enter the question text..."
                                required
                            />
                            {errors.question_text && (
                                <p className="mt-1 text-sm text-red-600">{errors.question_text}</p>
                            )}
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Option A */}
                            <div>
                                <label htmlFor="option_a" className="block text-sm font-bold text-slate-900 mb-2">
                                    Option A <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="option_a"
                                    value={data.option_a}
                                    onChange={(e) => setData('option_a', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                    placeholder="Enter option A"
                                    required
                                />
                                {errors.option_a && (
                                    <p className="mt-1 text-sm text-red-600">{errors.option_a}</p>
                                )}
                            </div>

                            {/* Option B */}
                            <div>
                                <label htmlFor="option_b" className="block text-sm font-bold text-slate-900 mb-2">
                                    Option B <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="option_b"
                                    value={data.option_b}
                                    onChange={(e) => setData('option_b', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                    placeholder="Enter option B"
                                    required
                                />
                                {errors.option_b && (
                                    <p className="mt-1 text-sm text-red-600">{errors.option_b}</p>
                                )}
                            </div>

                            {/* Option C */}
                            <div>
                                <label htmlFor="option_c" className="block text-sm font-bold text-slate-900 mb-2">
                                    Option C <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="option_c"
                                    value={data.option_c}
                                    onChange={(e) => setData('option_c', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                    placeholder="Enter option C"
                                    required
                                />
                                {errors.option_c && (
                                    <p className="mt-1 text-sm text-red-600">{errors.option_c}</p>
                                )}
                            </div>

                            {/* Option D */}
                            <div>
                                <label htmlFor="option_d" className="block text-sm font-bold text-slate-900 mb-2">
                                    Option D <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    id="option_d"
                                    value={data.option_d}
                                    onChange={(e) => setData('option_d', e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                    placeholder="Enter option D"
                                    required
                                />
                                {errors.option_d && (
                                    <p className="mt-1 text-sm text-red-600">{errors.option_d}</p>
                                )}
                            </div>
                        </div>

                        {/* Correct Option */}
                        <div>
                            <label htmlFor="correct_option" className="block text-sm font-bold text-slate-900 mb-2">
                                Correct Answer <span className="text-red-600">*</span>
                            </label>
                            <select
                                id="correct_option"
                                value={data.correct_option}
                                onChange={(e) => setData('correct_option', e.target.value)}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                required
                            >
                                <option value="" className="bg-white text-slate-900">Select Correct Option</option>
                                <option value="A" className="bg-white text-slate-900">A</option>
                                <option value="B" className="bg-white text-slate-900">B</option>
                                <option value="C" className="bg-white text-slate-900">C</option>
                                <option value="D" className="bg-white text-slate-900">D</option>
                            </select>
                            {errors.correct_option && (
                                <p className="mt-1 text-sm text-red-600">{errors.correct_option}</p>
                            )}
                        </div>

                        {/* Explanation */}
                        <div>
                            <label htmlFor="explanation" className="block text-sm font-bold text-slate-900 mb-2">
                                Explanation (Optional)
                            </label>
                            <textarea
                                id="explanation"
                                value={data.explanation}
                                onChange={(e) => setData('explanation', e.target.value)}
                                rows={3}
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm resize-none"
                                placeholder="Optional explanation for the correct answer..."
                            />
                            {errors.explanation && (
                                <p className="mt-1 text-sm text-red-600">{errors.explanation}</p>
                            )}
                        </div>

                        {/* Form Actions */}
                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link
                                href={route('questions.index')}
                                className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Adding...' : 'Add Question'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

