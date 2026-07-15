/**
 * Examination Show Page - Super Admin
 * 
 * Displays quiz details and allows managing questions (Step 2: Add Questions).
 * 
 * @package Resources\JS\Pages\Examination
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Plus, Edit, Trash2, ArrowLeft, Clock, FileText, Image as ImageIcon } from 'lucide-react';

export default function Show({ quiz }) {
    // Safety check for quiz data with detailed error handling
    if (!quiz) {
        return (
            <AuthenticatedLayout
                
            >
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                    <p className="text-slate-900">Examination paper not found or failed to load.</p>
                    <Link
                        href={route('examination.index')}
                        className="mt-4 inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Papers</span>
                    </Link>
                </div>
            </AuthenticatedLayout>
        );
    }

    // Ensure questions is always an array
    const questions = Array.isArray(quiz.questions) ? quiz.questions : [];

    const handleDeleteQuestion = (questionId) => {
        if (!questionId) {
            console.error('Question ID is missing');
            return;
        }
        
        if (confirm('Are you sure you want to delete this question?')) {
            try {
                router.delete(route('examination.questions.destroy', questionId), {
                    preserveScroll: true,
                    onError: (errors) => {
                        console.error('Error deleting question:', errors);
                        alert('Failed to delete question. Please try again.');
                    },
                });
            } catch (error) {
                console.error('Error in handleDeleteQuestion:', error);
                alert('An error occurred while deleting the question.');
            }
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-slate-900">
                            {quiz?.title || 'Examination Paper'}
                        </h2>
                        <p className="text-sm text-slate-700 mt-1">
                            {quiz?.description || 'No description'}
                        </p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Link
                            href={route('examination.edit', quiz?.id)}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-all"
                        >
                            <Edit className="w-4 h-4" />
                            <span>Edit Paper</span>
                        </Link>
                        <Link
                            href={route('examination.index')}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back</span>
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={quiz?.title || 'Examination Paper'} />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Examination Paper</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Examination Paper</p>
                </div>
                </div>

            <div className="space-y-6">
                {/* Paper Info Card */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                                <BookOpen className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Paper Information</h3>
                            </div>
                        </div>
                        <Link
                            href={route('examination.questions.create', quiz?.id)}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Add Question to Paper</span>
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center space-x-2 text-slate-700">
                            <Clock className="w-5 h-5" />
                            <div>
                                <p className="text-xs text-slate-600">Time Limit</p>
                                <p className="text-sm font-bold text-slate-900">{quiz?.time_limit_minutes || 0} minutes</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2 text-slate-700">
                            <FileText className="w-5 h-5" />
                            <div>
                                <p className="text-xs text-slate-600">Total Questions</p>
                                <p className="text-sm font-bold text-slate-900">{questions.length}</p>
                            </div>
                        </div>
                        <div>
                            <p className="text-xs text-slate-600">Status</p>
                            <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                                quiz?.is_active
                                    ? 'bg-green-100 text-green-800 border border-green-300'
                                    : 'bg-gray-100 text-gray-800 border border-gray-300'
                            }`}>
                                {quiz?.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Questions List */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Questions ({questions.length})</h3>

                    {questions && questions.length > 0 ? (
                        <div className="space-y-4">
                            {questions.map((question, index) => {
                                // Safety check for question data
                                if (!question || !question.id) {
                                    return null;
                                }
                                
                                return (
                                    <div
                                        key={question.id}
                                        className="rounded-lg bg-white backdrop-blur-sm border border-slate-300 p-4 hover:bg-white/60 transition-all"
                                    >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-3 mb-3">
                                                <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                                                    {index + 1}
                                                </span>
                                                <div className="flex-1">
                                                    <p className="text-slate-900 font-medium">{question.question_text}</p>
                                                    {question.question_image && (
                                                        <img
                                                            src={`/storage/${question.question_image}`}
                                                            alt="Question"
                                                            className="mt-2 max-w-md rounded-lg border-2 border-slate-400 shadow-md"
                                                            onError={(e) => {
                                                                e.target.style.display = 'none';
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 mt-4">
                                                {['A', 'B', 'C', 'D'].map((option) => {
                                                    const optionKey = option.toLowerCase();
                                                    const optionText = question[`option_${optionKey}`] || `Option ${option} text missing`;
                                                    const optionImage = question[`option_${optionKey}_image`];
                                                    const isCorrect = question.correct_option === option;

                                                    return (
                                                        <div
                                                            key={option}
                                                            className={`p-3 rounded-lg border-2 ${
                                                                isCorrect
                                                                    ? 'bg-green-50 border-green-500'
                                                                    : 'bg-white/50 border-slate-300'
                                                            }`}
                                                        >
                                                            <div className="flex items-start space-x-2">
                                                                <span className={`font-bold ${
                                                                    isCorrect ? 'text-green-700' : 'text-slate-700'
                                                                }`}>
                                                                    {option}:
                                                                </span>
                                                                <div className="flex-1">
                                                                    <p className={`text-sm ${
                                                                        isCorrect ? 'text-green-900 font-semibold' : 'text-slate-900'
                                                                    }`}>
                                                                        {optionText}
                                                                    </p>
                                                                    {optionImage && (
                                                                        <img
                                                                            src={`/storage/${optionImage}`}
                                                                            alt={`Option ${option}`}
                                                                            className="mt-2 max-w-xs rounded-lg border-2 border-slate-400 shadow-md"
                                                                            onError={(e) => {
                                                                                e.target.style.display = 'none';
                                                                            }}
                                                                        />
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-2 ml-4">
                                            <Link
                                                href={route('examination.questions.edit', question.id)}
                                                className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                title="Edit Question"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteQuestion(question.id)}
                                                className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                title="Delete Question"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Questions Added</h3>
                            <p className="text-slate-700 mb-6">Add questions to this examination paper.</p>
                            <Link
                                href={route('examination.questions.create', quiz?.id)}
                                className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Add Question to Paper</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

