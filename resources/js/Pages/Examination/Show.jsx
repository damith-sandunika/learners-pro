import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Plus, Edit, ArrowLeft, Clock, FileText } from 'lucide-react';
import QuizQuestionCard from '@/Components/Examination/QuizQuestionCard';

export default function Show({ quiz }) {
    if (!quiz) {
        return (
            <AuthenticatedLayout pageTitle="Examination Paper" pageSubtitle="Paper not found">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-8 text-center">
                    <p className="text-xs text-slate-700">Examination paper not found or failed to load.</p>
                    <Link href={route('examination.index')} className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all">
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back to Papers</span>
                    </Link>
                </div>
            </AuthenticatedLayout>
        );
    }

    const questions = Array.isArray(quiz.questions) ? quiz.questions : [];

    const handleDeleteQuestion = (questionId) => {
        if (!questionId) return;
        if (confirm('Are you sure you want to delete this question?')) {
            router.delete(route('examination.questions.destroy', questionId), {
                preserveScroll: true,
                onError: () => alert('Failed to delete question. Please try again.'),
            });
        }
    };

    const headerActions = (
        <>
            <Link href={route('examination.edit', quiz?.id)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all">
                <Edit className="w-3.5 h-3.5" /><span>Edit Paper</span>
            </Link>
            <Link href={route('examination.index')} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all">
                <ArrowLeft className="w-3.5 h-3.5" /><span>Back</span>
            </Link>
        </>
    );

    return (
        <AuthenticatedLayout
            pageTitle={quiz?.title || 'Examination Paper'}
            pageSubtitle={quiz?.description || 'Manage examination paper & questions'}
            headerActions={headerActions}
        >
            <Head title={quiz?.title || 'Examination Paper'} />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xs shrink-0">
                                <BookOpen className="w-4 h-4 text-white" />
                            </div>
                            <h3 className="text-sm font-extrabold text-slate-900">Paper Information</h3>
                        </div>
                        <Link href={route('examination.questions.create', quiz?.id)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs">
                            <Plus className="w-5 h-5" /><span>Add Question to Paper</span>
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
                                quiz?.is_active ? 'bg-green-100 text-green-800 border border-green-300' : 'bg-gray-100 text-gray-800 border border-gray-300'
                            }`}>
                                {quiz?.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-4">Questions ({questions.length})</h3>
                    {questions.length > 0 ? (
                        <div className="space-y-4">
                            {questions.map((question, index) => (
                                question?.id ? (
                                    <QuizQuestionCard key={question.id} question={question} index={index} onDelete={handleDeleteQuestion} />
                                ) : null
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <FileText className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Questions Added</h3>
                            <p className="text-slate-700 mb-6">Add questions to this examination paper.</p>
                            <Link href={route('examination.questions.create', quiz?.id)} className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm">
                                <Plus className="w-5 h-5" /><span>Add Question to Paper</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
