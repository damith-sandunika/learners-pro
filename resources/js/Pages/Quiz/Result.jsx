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
    // Safety checks
    if (!result) {
        return (
            <AuthenticatedLayout>
                <Head title="Exam Results" />
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-12 text-center">
                    <p className="text-slate-900 font-medium">Result not found.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const quiz = result?.quiz || {};
    const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
    const answers = Array.isArray(result?.answers) ? result.answers : [];
    const answersMap = {};
    
    answers.forEach((answer) => {
        if (answer?.question_id) {
            answersMap[answer.question_id] = answer;
        }
    });

    const scorePercentage = result?.score || 0;
    const isPassed = scorePercentage >= 50; // 50% passing grade

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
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
            <Head title="Exam Results" />

            <div className="space-y-6">
                {/* Score Summary Card */}
                <div className={`rounded-2xl bg-white/60 backdrop-blur-xl border-2 shadow-lg p-6 ${
                    isPassed ? 'border-green-500' : 'border-red-500'
                }`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className={`w-16 h-16 rounded-xl flex items-center justify-center shadow-lg ${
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
                            <div>
                                <h3 className="text-2xl font-bold text-slate-900">{quiz?.title || 'Examination'}</h3>
                                <p className="text-sm font-medium text-slate-700">
                                    Completed on {result?.completed_at ? new Date(result.completed_at).toLocaleString() : 'N/A'}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className={`text-4xl font-bold ${
                                isPassed ? 'text-green-600' : 'text-red-600'
                            }`}>
                                {scorePercentage.toFixed(1)}%
                            </div>
                            <p className="text-sm font-medium text-slate-700 mt-1">
                                {result?.correct_answers || 0} / {result?.total_questions || 0} correct
                            </p>
                            <div className="flex items-center space-x-2 text-slate-700 mt-2">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm font-medium">{formatTime(result?.time_taken || 0)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Results by Question */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-6">Question Review</h3>
                    
                    <div className="space-y-6">
                        {questions.map((question, index) => {
                            if (!question || !question.id) return null;
                            
                            const answer = answersMap[question.id];
                            const isCorrect = answer?.is_correct || false;
                            const selectedOption = answer?.selected_option || 'Not answered';
                            const correctOption = question?.correct_option || '';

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
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                                            isCorrect
                                                ? 'bg-green-600 text-white'
                                                : 'bg-red-600 text-white'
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
                                                    className="max-w-md rounded-lg border-2 border-slate-400 shadow-md mb-4"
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
                                            const optionText = question?.[`option_${optionKey}`] || `Option ${option} text missing`;
                                            const optionImage = question?.[`option_${optionKey}_image`];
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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

