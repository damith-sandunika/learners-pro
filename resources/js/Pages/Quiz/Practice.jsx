/**
 * Quiz Practice Page
 * 
 * Student interface for taking theory quiz with random questions.
 * 
 * @package Resources\JS\Pages\Quiz
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, XCircle, Trophy, ArrowRight } from 'lucide-react';

export default function Practice({ questions }) {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showResult, setShowResult] = useState(false);
    const [answeredQuestions, setAnsweredQuestions] = useState([]);
    const [score, setScore] = useState(0);

    // Initialize answered questions array
    useEffect(() => {
        if (questions && questions.length > 0) {
            setAnsweredQuestions(new Array(questions.length).fill(null));
        }
    }, [questions]);

    /**
     * Handle answer selection
     */
    const handleAnswerSelect = (option) => {
        if (selectedAnswer !== null) return; // Prevent changing answer after selection

        const currentQuestion = questions[currentQuestionIndex];
        const isCorrect = currentQuestion.correct_option === option;

        setSelectedAnswer(option);
        
        // Update answered questions array
        const updatedAnswers = [...answeredQuestions];
        updatedAnswers[currentQuestionIndex] = {
            selected: option,
            correct: currentQuestion.correct_option,
            isCorrect: isCorrect,
        };
        setAnsweredQuestions(updatedAnswers);

        // Update score if correct
        if (isCorrect) {
            setScore((prevScore) => prevScore + 1);
        }

        // Move to next question after 2 seconds
        setTimeout(() => {
            if (currentQuestionIndex < questions.length - 1) {
                setCurrentQuestionIndex((prevIndex) => prevIndex + 1);
                setSelectedAnswer(null);
            } else {
                // Quiz completed
                setShowResult(true);
            }
        }, 2000);
    };

    /**
     * Restart quiz (reload page to get new random questions)
     */
    const handleRestart = () => {
        window.location.reload();
    };

    if (!questions || questions.length === 0) {
        return (
            <AuthenticatedLayout
                
            >
                <Head title="Theory Quiz" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Theory Quiz</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Theory Quiz</p>
                </div>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <p className="text-slate-700 text-center">No questions available. Please contact an administrator.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

    // Show result screen
    if (showResult) {
        const percentage = Math.round((score / questions.length) * 100);
        return (
            <AuthenticatedLayout
                header={<h2 className="text-xl font-semibold leading-tight text-slate-900">Theory Quiz - Results</h2>}
            >
                <Head title="Quiz Results" />
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 max-w-2xl w-full">
                        <div className="text-center">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
                                <Trophy className="w-10 h-10 text-white" />
                            </div>
                            <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-4">Quiz Completed!</h2>
                            <div className="mb-6">
                                <p className="text-5xl font-bold text-slate-900 mb-2">
                                    {score}/{questions.length}
                                </p>
                                <p className="text-2xl font-semibold text-slate-700">
                                    {percentage}% Score
                                </p>
                            </div>
                            <div className="mb-8">
                                <p className="text-lg text-slate-700 mb-4">
                                    {percentage >= 80 ? 'Excellent work! 🎉' : 
                                     percentage >= 60 ? 'Good job! 👍' : 
                                     percentage >= 40 ? 'Keep practicing! 💪' : 
                                     'Review the material and try again! 📚'}
                                </p>
                            </div>
                            <div className="flex items-center justify-center space-x-4">
                                <Link
                                    href={route('dashboard')}
                                    className="px-6 py-3 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                                >
                                    Back to Dashboard
                                </Link>
                                <button
                                    onClick={handleRestart}
                                    className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl"
                                >
                                    <span>Take Quiz Again</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </AuthenticatedLayout>
        );
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-slate-900">Theory Quiz Practice</h2>}
        >
            <Head title="Theory Quiz" />

            <div className="space-y-6">
                {/* Progress Bar */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-slate-900">
                            Question {currentQuestionIndex + 1} of {questions.length}
                        </span>
                        <span className="text-sm font-bold text-slate-700">
                            Score: {score}/{currentQuestionIndex + 1}
                        </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-3">
                        <div
                            className="bg-gradient-to-r from-indigo-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Question Card */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8">
                    <div className="mb-6">
                        <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900 mb-4">
                            {currentQuestion.question_text}
                        </h3>
                    </div>

                    {/* Options */}
                    <div className="space-y-4">
                        {['A', 'B', 'C', 'D'].map((option) => {
                            const optionKey = `option_${option.toLowerCase()}`;
                            const optionText = currentQuestion[optionKey];
                            const isSelected = selectedAnswer === option;
                            const isCorrect = currentQuestion.correct_option === option;
                            const showResult = selectedAnswer !== null;

                            let buttonClass = "w-full text-left px-6 py-4 rounded-xl border-2 transition-all duration-200 font-medium text-slate-900 ";
                            
                            if (showResult) {
                                if (isCorrect) {
                                    buttonClass += "bg-green-100 border-green-500 text-green-900 ";
                                } else if (isSelected && !isCorrect) {
                                    buttonClass += "bg-red-100 border-red-500 text-red-900 ";
                                } else {
                                    buttonClass += "bg-white border-slate-300 text-slate-600 ";
                                }
                            } else {
                                if (isSelected) {
                                    buttonClass += "bg-indigo-100 border-indigo-500 text-indigo-900 ";
                                } else {
                                    buttonClass += "bg-white/50 border-slate-400 hover:bg-white/70 hover:border-indigo-400 ";
                                }
                            }

                            return (
                                <button
                                    key={option}
                                    onClick={() => handleAnswerSelect(option)}
                                    disabled={selectedAnswer !== null}
                                    className={buttonClass}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            <span className="w-10 h-10 rounded-full bg-white/60 border-2 border-current flex items-center justify-center font-bold">
                                                {option}
                                            </span>
                                            <span>{optionText}</span>
                                        </div>
                                        {showResult && isCorrect && (
                                            <CheckCircle className="w-6 h-6 text-green-600" />
                                        )}
                                        {showResult && isSelected && !isCorrect && (
                                            <XCircle className="w-6 h-6 text-red-600" />
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Explanation (shown after answer) */}
                    {selectedAnswer !== null && currentQuestion.explanation && (
                        <div className="mt-6 p-4 rounded-lg bg-blue-50 border border-blue-200">
                            <p className="text-sm font-bold text-blue-900 mb-1">Explanation:</p>
                            <p className="text-sm text-blue-800">{currentQuestion.explanation}</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

