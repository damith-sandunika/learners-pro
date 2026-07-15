/**
 * Quiz Available Page - Student
 * 
 * Lists all available examination papers for students to take.
 * 
 * @package Resources\JS\Pages\Quiz
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { BookOpen, Clock, FileText, Play } from 'lucide-react';

export default function Available({ quizzes }) {
    const quizzesList = Array.isArray(quizzes) ? quizzes : [];
    
    return (
        <AuthenticatedLayout
            
        >
            <Head title="Available Examinations - Sisira Driving Training School" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Available Examinations</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Available Examinations</p>
                </div>
                </div>

            <div className="space-y-6">
                {quizzesList.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {quizzesList.map((quiz) => {
                            if (!quiz || !quiz.id) return null;
                            
                            return (
                            <div
                                key={quiz.id}
                                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 hover:shadow-xl transition-all"
                            >
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                                        <BookOpen className="w-6 h-6 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">{quiz?.title || 'Examination'}</h3>
                                        {quiz?.description && (
                                            <p className="text-sm font-medium text-slate-700 mt-1 line-clamp-2">{quiz.description}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center space-x-4 mb-4 text-slate-700">
                                    <div className="flex items-center space-x-2">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-sm font-bold">{quiz?.time_limit_minutes || 0} min</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <FileText className="w-4 h-4" />
                                        <span className="text-sm font-bold">{Array.isArray(quiz?.questions) ? quiz.questions.length : 0} questions</span>
                                    </div>
                                </div>

                                <Link
                                    href={route('quiz.start', quiz?.id)}
                                    className="w-full inline-flex items-center justify-center space-x-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl"
                                >
                                    <Play className="w-5 h-5" />
                                    <span>Start Exam</span>
                                </Link>
                            </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                        <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Examinations Available</h3>
                        <p className="text-slate-700">There are no active examination papers at this time.</p>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

