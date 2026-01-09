/**
 * Quiz Results Index Page
 * 
 * Lists all quiz results with filtering options.
 * 
 * @package Resources\JS\Pages\Quiz
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { BookOpen, Eye, Award, Clock } from 'lucide-react';

export default function Results({ results, filters }) {
    const resultsData = results?.data || [];
    
    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-slate-900">
                    Quiz Results
                </h2>
            }
        >
            <Head title="Quiz Results" />

            <div className="space-y-6">
                {resultsData.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                        {resultsData.map((result) => {
                            if (!result || !result.id) return null;
                            
                            const isPassed = (result?.score || 0) >= 50;
                            
                            return (
                                <div
                                    key={result.id}
                                    className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6 hover:shadow-xl transition-all"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-4 mb-3">
                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                                                    isPassed
                                                        ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                                                        : 'bg-gradient-to-br from-red-500 to-rose-600'
                                                }`}>
                                                    <Award className="w-6 h-6 text-white" />
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-slate-900">{result?.quiz?.title || 'Examination'}</h3>
                                                    <p className="text-sm font-medium text-slate-700">
                                                        {result?.student?.full_name || 'Unknown Student'} • {result?.completed_at ? new Date(result.completed_at).toLocaleDateString() : 'N/A'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center space-x-6">
                                                <div className="flex items-center space-x-2 text-slate-700">
                                                    <Award className="w-4 h-4" />
                                                    <span className="text-sm font-medium">
                                                        Score: <span className={`font-bold ${
                                                            isPassed ? 'text-green-600' : 'text-red-600'
                                                        }`}>
                                                            {(result?.score || 0).toFixed(1)}%
                                                        </span>
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-2 text-slate-700">
                                                    <BookOpen className="w-4 h-4" />
                                                    <span className="text-sm font-medium">
                                                        {result?.correct_answers || 0} / {result?.total_questions || 0} correct
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-2 text-slate-700">
                                                    <Clock className="w-4 h-4" />
                                                    <span className="text-sm font-medium">
                                                        {Math.floor((result?.time_taken || 0) / 60)}m {(result?.time_taken || 0) % 60}s
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <Link
                                            href={route('quiz.result', result.id)}
                                            className="ml-4 p-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg transition-all"
                                            title="View Details"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-12 text-center">
                        <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">No Results Found</h3>
                        <p className="text-slate-700">No quiz results available at this time.</p>
                    </div>
                )}

                {/* Pagination */}
                {results?.links && Array.isArray(results.links) && (
                    <div className="flex justify-center">
                        <div className="flex space-x-2">
                            {results.links.map((link, index) => (
                                <Link
                                    key={index}
                                    href={link.url || '#'}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                                        link.active
                                            ? 'bg-indigo-600 text-white'
                                            : 'bg-white/60 text-slate-900 hover:bg-white/70 border border-white/40'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

