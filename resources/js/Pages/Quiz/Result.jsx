/**
 * Quiz Result Page - Student/Admin
 * 
 * Displays detailed quiz results with correct/incorrect answers and images.
 * 
 * @package Resources\JS\Pages\Quiz
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, XCircle, Clock, Award, ArrowLeft } from 'lucide-react';

export default function Result({ result }) {
    // Safety checks with comprehensive null handling
    if (!result) {
        return (
            <AuthenticatedLayout
                
            >
                <Head title="Exam Results - Sisira Driving Training School" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Exam Results</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Exam Results</p>
                </div>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                    <p className="text-slate-900 font-medium text-lg">Result not found.</p>
                    <Link
                        href={route('quiz.available')}
                        className="mt-4 inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Available Exams</span>
                    </Link>
                </div>
            </AuthenticatedLayout>
        );
    }

    // Safely extract data with comprehensive null checks
    const quiz = result?.quiz || null;
    const questions = (quiz && Array.isArray(quiz?.questions)) ? quiz.questions : [];
    const answers = Array.isArray(result?.answers) ? result.answers : [];
    const answersMap = {};
    
    // Build answers map safely
    answers.forEach((answer) => {
        if (answer && typeof answer === 'object' && answer?.question_id) {
            answersMap[answer.question_id] = answer;
        }
    });

    const scorePercentage = parseFloat(result?.score) || 0;
    const correctAnswers = parseInt(result?.correct_answers) || 0;
    const totalQuestions = parseInt(result?.total_questions) || questions.length || 0;
    // Passing rule: 35 or more correct answers out of 50 questions
    const isPassed = correctAnswers >= 35;
    const timeTaken = parseInt(result?.time_taken) || 0;

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return '0m 0s';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            return new Date(dateString).toLocaleString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return 'N/A';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-slate-900">
                        Examination Results
                    </h2>
                    <Link
                        href={route('quiz.available')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Exams</span>
                    </Link>
                </div>
            }
        >
            <Head title={`Exam Results - ${quiz?.title || 'Examination'} - Sisira Driving Training School`} />

            <div className="space-y-6">
                {/* Score Summary Card */}
                <div className={`rounded-2xl bg-white border border-slate-200 border-2 shadow-sm p-6 ${
                    isPassed ? 'border-green-500' : 'border-red-500'
                }`}>
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center space-x-4">
                            <div className={`w-16 h-16 rounded-xl flex items-center justify-center shadow-sm ${
                                isPassed
                                    ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                                    : 'bg-gradient-to-br from-red-500 to-rose-600'
                            }`}>
                                {isPassed ? (
                                    <Award className="w-8 h-8 text-white" />
                                ) : (
                                    <XCircle className="w-8 h-8 text-white" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-xl md:text-2xl font-bold text-slate-900">{quiz?.title || 'Examination'}</h3>
                                <p className="text-sm font-medium text-slate-700">
                                    Completed on {formatDate(result?.completed_at)}
                                </p>
                                {/* Pass/Fail Status Badge */}
                                <div className="mt-2">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                                        isPassed
                                            ? 'bg-green-100 text-green-800 border border-green-300'
                                            : 'bg-red-100 text-red-800 border border-red-300'
                                    }`}>
                                        {isPassed ? (
                                            <>
                                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                                PASS (35/50 Required)
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="w-3 h-3 mr-1" />
                                                FAIL (Need 35/50)
                                            </>
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                            <div className={`text-3xl md:text-4xl font-bold ${
                                isPassed ? 'text-green-600' : 'text-red-600'
                            }`}>
                                {scorePercentage.toFixed(1)}%
                            </div>
                            <p className="text-sm font-bold text-slate-900 mt-1">
                                {correctAnswers} / {totalQuestions} correct
                            </p>
                            <p className="text-xs text-slate-600 mt-1">
                                Required: 35/50 to pass
                            </p>
                            {timeTaken > 0 && (
                                <div className="flex items-center justify-end space-x-2 text-slate-700 mt-2">
                                    <Clock className="w-4 h-4" />
                                    <span className="text-sm font-medium">{formatTime(timeTaken)}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Results by Question */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900 mb-6">Question Review</h3>
                    
                    {questions.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-slate-700 font-medium">No questions available for review.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {questions.map((question, index) => {
                                if (!question || typeof question !== 'object' || !question.id) return null;
                                
                                const answer = answersMap[question.id] || null;
                                const isCorrect = answer?.is_correct === true;
                                const selectedOption = (answer?.selected_option || '').toUpperCase();
                                const correctOption = (question?.correct_option || '').toUpperCase();

                                return (
                                <div
                                    key={question.id}
                                    className={`rounded-lg border-2 p-4 ${
                                        isCorrect
                                            ? 'bg-green-50 border-green-500'
                                            : 'bg-red-50 border-red-500'
                                    }`}
                                >
                                    <div className="flex items-start space-x-3 mb-4">
                                        <div className={`w-6 h-6 flex-shrink-0 rounded-full flex items-center justify-center text-xs font-black shadow-sm ${
                                            isCorrect
                                                ? 'bg-green-100 text-green-700 border border-green-300'
                                                : 'bg-red-100 text-red-700 border border-red-300'
                                        }`}>
                                            {index + 1}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2 mb-2">
                                                {isCorrect ? (
                                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                                ) : (
                                                    <XCircle className="w-5 h-5 text-red-600" />
                                                )}
                                                <span className={`font-semibold ${
                                                    isCorrect ? 'text-green-800' : 'text-red-800'
                                                }`}>
                                                    {isCorrect ? 'Correct' : 'Incorrect'}
                                                </span>
                                            </div>
                                            <p className="text-slate-900 font-medium mb-2">{question?.question_text || 'Question text not available'}</p>
                                            {question?.question_image && (
                                                <img
                                                    src={`/storage/${question.question_image}`}
                                                    alt="Question"
                                                    className="w-full max-w-xs sm:max-w-sm rounded-lg border border-slate-200 shadow-sm mb-4 object-contain"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {/* Options Display */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {['A', 'B', 'C', 'D'].map((option) => {
                                            const optionKey = option.toLowerCase();
                                            const optionText = (question && typeof question === 'object' && question[`option_${optionKey}`]) 
                                                ? question[`option_${optionKey}`] 
                                                : `Option ${option} text missing`;
                                            const optionImage = (question && typeof question === 'object') 
                                                ? question[`option_${optionKey}_image`] 
                                                : null;
                                            const isSelected = selectedOption === option;
                                            const isCorrectAnswer = correctOption === option;

                                            return (
                                                <div
                                                    key={option}
                                                    className={`p-3 rounded-lg border-2 ${
                                                        isCorrectAnswer
                                                            ? 'bg-green-100 border-green-500'
                                                            : isSelected && !isCorrectAnswer
                                                            ? 'bg-red-100 border-red-500'
                                                            : 'bg-white/50 border-slate-300'
                                                    }`}
                                                >
                                                    <div className="flex items-start space-x-2">
                                                        <span className={`font-bold ${
                                                            isCorrectAnswer
                                                                ? 'text-green-700'
                                                                : isSelected && !isCorrectAnswer
                                                                ? 'text-red-700'
                                                                : 'text-slate-700'
                                                        }`}>
                                                            {option}:
                                                        </span>
                                                        <div className="flex-1">
                                                            <p className={`text-sm ${
                                                                isCorrectAnswer
                                                                    ? 'text-green-900 font-semibold'
                                                                    : isSelected && !isCorrectAnswer
                                                                    ? 'text-red-900 font-semibold'
                                                                    : 'text-slate-900'
                                                            }`}>
                                                                {optionText}
                                                                {isCorrectAnswer && ' ✓ (Correct)'}
                                                                {isSelected && !isCorrectAnswer && ' ✗ (Your Answer)'}
                                                            </p>
                                                            {optionImage && (
                                                                <img
                                                                    src={`/storage/${optionImage}`}
                                                                    alt={`Option ${option}`}
                                                                    className="mt-2 w-24 sm:w-32 rounded-lg border border-slate-200 shadow-sm object-contain"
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

                                    {question?.explanation && (
                                        <div className="mt-4 p-3 bg-blue-50 border border-blue-300 rounded-lg">
                                            <p className="text-sm font-semibold text-blue-900 mb-1">Explanation:</p>
                                            <p className="text-sm text-blue-800">{question.explanation}</p>
                                        </div>
                                    )}
                                </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

