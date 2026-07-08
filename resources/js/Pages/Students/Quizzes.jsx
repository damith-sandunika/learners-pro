/**
 * Student Quizzes Page
 *
 * Shows available quizzes and past attempt history.
 *
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link } from "@inertiajs/react";
import {
    BookOpen,
    Clock,
    Award,
    Play,
    Eye,
    CheckCircle2,
    XCircle,
    FileText,
} from "lucide-react";

export default function Quizzes({ availableQuizzes = [], pastAttempts = [] }) {
    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    /**
     * Get passing status
     * Passing rule: 35 or more correct answers out of 50 questions
     */
    const getPassingStatus = (attempt) => {
        const correctAnswers = parseInt(attempt?.correct_answers) || 0;
        const percentage = parseFloat(attempt?.score) || 0;
        return {
            passed: correctAnswers >= 35, // Must have 35+ correct answers
            percentage: percentage.toFixed(1),
            correctAnswers: correctAnswers,
            totalQuestions: parseInt(attempt?.total_questions) || 50,
        };
    };

    return (
        <AuthenticatedLayout>
            <Head title="Theory Quizzes - Sisira Driving Training School" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                        My Quizzes
                    </h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">
                        Manage Your Quizzes
                    </p>
                </div>
            </div>

            <div className="space-y-6 max-w-7xl mx-auto">
                {/* Available Papers Section */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-lg p-6">
                    <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                        <BookOpen className="w-6 h-6" />
                        <span>Available Examination Papers</span>
                    </h3>

                    {availableQuizzes && availableQuizzes.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {availableQuizzes.map((quiz) => (
                                <div
                                    key={quiz.id}
                                    className="rounded-xl bg-white border border-slate-200 shadow-md p-6 hover:shadow-lg transition-all"
                                >
                                    <div className="flex items-center space-x-3 mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                            <BookOpen className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-sm sm:text-base lg:text-lg font-bold text-slate-900">
                                                {quiz.title || "Examination"}
                                            </h4>
                                            {quiz.description && (
                                                <p className="text-xs text-slate-700 mt-1 line-clamp-2">
                                                    {quiz.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-4 mb-4 text-slate-700">
                                        <div className="flex items-center space-x-2">
                                            <Clock className="w-4 h-4" />
                                            <span className="text-sm font-bold">
                                                {quiz.time_limit_minutes || 0}{" "}
                                                min
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <FileText className="w-4 h-4" />
                                            <span className="text-sm font-bold">
                                                {Array.isArray(quiz.questions)
                                                    ? quiz.questions.length
                                                    : 0}{" "}
                                                questions
                                            </span>
                                        </div>
                                    </div>

                                    <Link
                                        href={route("quiz.start", quiz.id)}
                                        className="w-full inline-flex items-center justify-center space-x-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-xl"
                                    >
                                        <Play className="w-5 h-5" />
                                        <span>Start Exam</span>
                                    </Link>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <p className="text-slate-700 font-medium text-lg">
                                No examinations available at this time.
                            </p>
                            <p className="text-sm text-slate-600 mt-2">
                                Check back later for new examination papers.
                            </p>
                        </div>
                    )}
                </div>

                {/* Past Attempts History */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-lg overflow-hidden">
                    <div className="p-6 border-b border-white/40">
                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 flex items-center space-x-2">
                            <Award className="w-6 h-6" />
                            <span>Past Attempts History</span>
                        </h3>
                    </div>

                    {pastAttempts && pastAttempts.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-white">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Quiz Name
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Date Taken
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Score
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white/20 divide-y divide-slate-200">
                                    {pastAttempts.map((attempt) => {
                                        const status =
                                            getPassingStatus(attempt);
                                        return (
                                            <tr
                                                key={attempt.id}
                                                className="hover:bg-white/30 transition-colors"
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="text-sm font-bold text-slate-900">
                                                        {attempt.quiz?.title ||
                                                            "Examination"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="text-sm text-slate-900">
                                                        {formatDate(
                                                            attempt.completed_at,
                                                        )}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="text-sm font-bold text-slate-900">
                                                        {status.correctAnswers}{" "}
                                                        /{" "}
                                                        {status.totalQuestions}
                                                    </span>
                                                    <span className="text-xs text-slate-700 ml-2">
                                                        ({status.percentage}%)
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                                                            status.passed
                                                                ? "bg-green-100 text-green-800 border border-green-300"
                                                                : "bg-red-100 text-red-800 border border-red-300"
                                                        }`}
                                                    >
                                                        {status.passed ? (
                                                            <>
                                                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                                                Pass
                                                            </>
                                                        ) : (
                                                            <>
                                                                <XCircle className="w-3 h-3 mr-1" />
                                                                Fail
                                                            </>
                                                        )}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Link
                                                        href={route(
                                                            "quiz.result",
                                                            attempt.id,
                                                        )}
                                                        className="inline-flex items-center space-x-1 text-sm font-bold text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        <span>
                                                            View Results
                                                        </span>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Award className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <p className="text-slate-700 font-medium text-lg">
                                No past attempts yet.
                            </p>
                            <p className="text-sm text-slate-600 mt-2">
                                Complete your first examination to see results
                                here.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
