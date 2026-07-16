/**
 * Quiz Take Page - Student
 * 
 * Timed examination interface with countdown timer and auto-submit.
 * 
 * @package Resources\JS\Pages\Quiz
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import { Clock, AlertCircle } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';

export default function Take({ quiz, result }) {
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    // Safety checks
    if (!quiz) {
        return (
            <AuthenticatedLayout>
                <Head title="Exam" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Exam</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Exam</p>
                </div>
                </div>
                <div className="text-center py-12">
                    <p className="text-slate-900">Exam not found.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeRemaining, setTimeRemaining] = useState((quiz?.time_limit_minutes || 60) * 60); // in seconds
    const [isSubmitting, setIsSubmitting] = useState(false);
    const timerRef = useRef(null);
    const startTimeRef = useRef(Date.now());

    const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
    const currentQuestion = questions[currentQuestionIndex] || null;

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleAnswerChange = (questionId, option) => {
        setAnswers((prev) => ({
            ...prev,
            [questionId]: option,
        }));
    };

    const submitQuiz = useCallback(() => {
        if (isSubmitting) return;
        
        setIsSubmitting(true);
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
        
        const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
        
        const answersArray = questions.map((q) => ({
            question_id: q?.id || 0,
            selected_option: answers[q?.id] || '',
        }));

        router.post(route('quiz.submit', quiz?.id), {
            result_id: result?.id,
            answers: answersArray,
            time_taken: timeTaken,
        }, {
            preserveScroll: false,
            onError: (errors) => {
                console.error('Quiz submission error:', errors);
                setIsSubmitting(false);
                alert('Failed to submit quiz. Please try again.');
            },
        });
    }, [isSubmitting, quiz, result, answers, questions]);

    // Timer countdown with auto-submit
    useEffect(() => {
        if (isSubmitting || timeRemaining <= 0) {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
            if (timeRemaining <= 0 && !isSubmitting) {
                submitQuiz();
            }
            return;
        }

        timerRef.current = setInterval(() => {
            setTimeRemaining((prev) => {
                if (prev <= 1) {
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [timeRemaining, isSubmitting, submitQuiz]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isSubmitting) return;
        setShowSubmitModal(true);
    };

    const confirmSubmit = () => {
        setShowSubmitModal(false);
        setIsSubmitting(true);
        if (timerRef.current) {
            clearInterval(timerRef.current);
        }
        submitQuiz();
    };

    const getTimeColor = () => {
        if (timeRemaining <= 60) return 'text-red-600';
        if (timeRemaining <= 300) return 'text-orange-600';
        return 'text-slate-900';
    };

    if (!currentQuestion) {
        return (
            <AuthenticatedLayout>
                <Head title="Exam" />
                <div className="text-center py-12">
                    <p className="text-slate-900">No questions available in this exam.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout>
            <Head title={`${quiz?.title || 'Examination'} - Sisira Driving Training School`} />

            <div className="space-y-6">
                {/* Timer and Progress Bar - Fixed Position */}
                <div className="sticky top-0 z-10 rounded-2xl bg-white border border-slate-200 shadow-sm p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm ${timeRemaining <= 60 ? 'animate-pulse' : ''}`}>
                                <Clock className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">{quiz?.title || 'Examination'}</h2>
                                <p className="text-sm font-bold text-slate-700">Question {currentQuestionIndex + 1} of {questions.length}</p>
                            </div>
                        </div>
                        <div className={`text-4xl font-bold ${getTimeColor()} font-mono`}>
                            {formatTime(timeRemaining)}
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                            className="bg-indigo-600 h-2 rounded-full transition-all duration-1000"
                            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                        />
                    </div>

                    {timeRemaining <= 60 && timeRemaining > 0 && (
                        <div className="mt-4 p-4 bg-red-100 border-2 border-red-500 rounded-lg flex items-center space-x-2 animate-pulse">
                            <AlertCircle className="w-6 h-6 text-red-600" />
                            <span className="text-base font-bold text-red-900">
                                ⚠️ URGENT: Less than 1 minute remaining! Exam will auto-submit when time runs out.
                            </span>
                        </div>
                    )}
                    {timeRemaining === 0 && (
                        <div className="mt-4 p-4 bg-red-200 border-2 border-red-600 rounded-lg flex items-center space-x-2">
                            <AlertCircle className="w-6 h-6 text-red-700" />
                            <span className="text-base font-bold text-red-900">
                                Time's Up! Submitting your exam...
                            </span>
                        </div>
                    )}
                </div>

                {/* Question Card */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <div className="mb-6">
                            <div className="flex items-center space-x-3 mb-4">
                                <span className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                                    {currentQuestionIndex + 1}
                                </span>
                                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">Question</h3>
                            </div>
                            <p className="text-slate-900 text-lg font-bold mb-4 leading-relaxed">{currentQuestion?.question_text || 'Question text not available'}</p>
                            {currentQuestion?.question_image && (
                                <div className="mb-6">
                                    <img
                                        src={`/storage/${currentQuestion.question_image}`}
                                        alt="Question"
                                        className="max-w-full rounded-lg border-2 border-slate-400 shadow-sm"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Options */}
                        <div className="space-y-3">
                            {['A', 'B', 'C', 'D'].map((option) => {
                                const optionKey = option.toLowerCase();
                                const optionText = currentQuestion?.[`option_${optionKey}`] || `Option ${option} text missing`;
                                const optionImage = currentQuestion?.[`option_${optionKey}_image`];
                                const isSelected = answers[currentQuestion?.id] === option;

                                return (
                                    <label
                                        key={option}
                                        className={`flex items-start space-x-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                                            isSelected
                                                ? 'bg-indigo-50 border-indigo-500 shadow-md'
                                                : 'bg-white/50 border-slate-300 hover:border-indigo-300 hover:bg-indigo-50/50'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name={`question_${currentQuestion?.id}`}
                                            value={option}
                                            checked={isSelected}
                                            onChange={() => handleAnswerChange(currentQuestion?.id, option)}
                                            className="mt-1 w-5 h-5 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2 mb-2">
                                                <span className="font-bold text-slate-900">{option}.</span>
                                                <span className="text-slate-900 font-medium">{optionText}</span>
                                            </div>
                                            {optionImage && (
                                                <img
                                                    src={`/storage/${optionImage}`}
                                                    alt={`Option ${option}`}
                                                    className="mt-3 max-w-md rounded-lg border-2 border-slate-400 shadow-md"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                            )}
                                        </div>
                                    </label>
                                );
                            })}
                        </div>
                    </div>

                    {/* Navigation and Submit */}
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                            disabled={currentQuestionIndex === 0}
                            className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-bold transition-all border border-white/40 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>

                        <div className="flex items-center space-x-2">
                            {questions.map((q, index) => {
                                if (!q || !q.id) return null;
                                return (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => setCurrentQuestionIndex(index)}
                                        className={`w-10 h-10 rounded-lg font-bold transition-all ${
                                            index === currentQuestionIndex
                                                ? 'bg-indigo-600 text-white'
                                                : answers[q.id]
                                                ? 'bg-green-500 text-white'
                                                : 'bg-white/60 text-slate-900 border border-white/40 hover:bg-white/70'
                                        }`}
                                    >
                                        {index + 1}
                                    </button>
                                );
                            })}
                        </div>

                        {currentQuestionIndex < questions.length - 1 ? (
                            <button
                                type="button"
                                onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm"
                            >
                                Next
                            </button>
                        ) : (
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-all shadow-sm disabled:opacity-50"
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Exam'}
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Custom Submit Modal */}
            {showSubmitModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setShowSubmitModal(false)}></div>
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md relative z-10 overflow-hidden transform transition-all">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <AlertCircle className="w-8 h-8 text-red-600" />
                            </div>
                            <h3 className="text-xl font-black text-slate-900 mb-2">Submit Exam?</h3>
                            <p className="text-slate-600 font-medium mb-6">
                                Are you sure you want to submit? You cannot change your answers after submission.
                            </p>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowSubmitModal(false)}
                                    className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={confirmSubmit}
                                    className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-sm"
                                >
                                    Yes, Submit
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

