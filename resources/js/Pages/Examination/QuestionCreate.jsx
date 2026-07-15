/**
 * Question Create Page - Super Admin
 * 
 * Form for adding a question to a specific examination paper with image uploads.
 * 
 * @package Resources\JS\Pages\Examination
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { BookOpen, ArrowLeft, Upload, Image as ImageIcon, X } from 'lucide-react';
import { useState } from 'react';

export default function QuestionCreate({ quiz }) {
    const [previews, setPreviews] = useState({
        question_image: null,
        option_a_image: null,
        option_b_image: null,
        option_c_image: null,
        option_d_image: null,
    });

    const { data, setData, post, processing, errors } = useForm({
        quiz_id: quiz?.id || '',
        question_text: '',
        question_image: null,
        option_a: '',
        option_a_image: null,
        option_b: '',
        option_b_image: null,
        option_c: '',
        option_c_image: null,
        option_d: '',
        option_d_image: null,
        correct_option: '',
        explanation: '',
    });

    const handleImageChange = (field, file) => {
        if (file) {
            setData(field, file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviews(prev => ({ ...prev, [field]: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = (field) => {
        setData(field, null);
        setPreviews(prev => ({ ...prev, [field]: null }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!quiz?.id) {
            alert('Quiz ID is missing. Please go back and try again.');
            return;
        }
        post(route('examination.questions.store', quiz.id), {
            preserveScroll: true,
            forceFormData: true, // Required for file uploads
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
                        href={quiz ? route('examination.show', quiz.id) : route('examination.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={quiz ? route('examination.show', quiz.id) : route('examination.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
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
                            <p className="text-sm text-slate-700">Add question text and images for question and options</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6" encType="multipart/form-data">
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
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm resize-none"
                                placeholder="Enter the question text..."
                                required
                            />
                            {errors.question_text && (
                                <p className="mt-1 text-sm text-red-600">{errors.question_text}</p>
                            )}
                        </div>

                        {/* Question Image */}
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2">
                                Question Image (Optional)
                            </label>
                            <div className="flex items-center space-x-4">
                                {previews.question_image ? (
                                    <div className="relative">
                                        <img
                                            src={previews.question_image}
                                            alt="Question preview"
                                            className="max-w-md rounded-lg border-2 border-slate-300"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveImage('question_image')}
                                            className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white/30 backdrop-blur-sm hover:border-indigo-500 transition-colors cursor-pointer">
                                        <div className="text-center">
                                            <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                            <span className="text-sm text-slate-700 font-medium">Click to upload question image</span>
                                            <span className="text-xs text-slate-500 block mt-1">PNG, JPG, GIF up to 5MB</span>
                                        </div>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => handleImageChange('question_image', e.target.files[0])}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                            </div>
                            {errors.question_image && (
                                <p className="mt-1 text-sm text-red-600">{errors.question_image}</p>
                            )}
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {['A', 'B', 'C', 'D'].map((option) => {
                                const optionKey = option.toLowerCase();
                                const optionTextKey = `option_${optionKey}`;
                                const optionImageKey = `option_${optionKey}_image`;

                                return (
                                    <div key={option} className="space-y-3">
                                        <label className="block text-sm font-bold text-slate-900">
                                            Option {option} <span className="text-red-600">*</span>
                                        </label>
                                        
                                        {/* Option Text */}
                                        <textarea
                                            value={data[optionTextKey]}
                                            onChange={(e) => setData(optionTextKey, e.target.value)}
                                            rows={3}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm resize-none"
                                            placeholder={`Enter option ${option}...`}
                                            required
                                        />
                                        {errors[optionTextKey] && (
                                            <p className="text-sm text-red-600">{errors[optionTextKey]}</p>
                                        )}

                                        {/* Option Image */}
                                        <div>
                                            <label className="block text-xs font-medium text-slate-700 mb-1">
                                                Option {option} Image (Optional)
                                            </label>
                                            {previews[optionImageKey] ? (
                                                <div className="relative">
                                                    <img
                                                        src={previews[optionImageKey]}
                                                        alt={`Option ${option} preview`}
                                                        className="w-full rounded-lg border-2 border-slate-300"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveImage(optionImageKey)}
                                                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className="flex items-center justify-center w-full h-24 border-2 border-dashed border-slate-400 rounded-lg bg-white/30 backdrop-blur-sm hover:border-indigo-500 transition-colors cursor-pointer">
                                                    <div className="text-center">
                                                        <Upload className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                                                        <span className="text-xs text-slate-700">Upload image</span>
                                                    </div>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) => handleImageChange(optionImageKey, e.target.files[0])}
                                                        className="hidden"
                                                    />
                                                </label>
                                            )}
                                            {errors[optionImageKey] && (
                                                <p className="text-xs text-red-600 mt-1">{errors[optionImageKey]}</p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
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
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm"
                                required
                            >
                                <option value="" className="bg-white text-slate-900">Select Correct Answer</option>
                                <option value="A" className="bg-white text-slate-900">Option A</option>
                                <option value="B" className="bg-white text-slate-900">Option B</option>
                                <option value="C" className="bg-white text-slate-900">Option C</option>
                                <option value="D" className="bg-white text-slate-900">Option D</option>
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
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm resize-none"
                                placeholder="Optional explanation for the correct answer..."
                            />
                            {errors.explanation && (
                                <p className="mt-1 text-sm text-red-600">{errors.explanation}</p>
                            )}
                        </div>

                        {/* Form Actions */}
                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link
                                href={quiz ? route('examination.show', quiz.id) : route('examination.index')}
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

