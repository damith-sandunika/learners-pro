/**
 * Questions Index Page
 * 
 * Displays a list of all theory quiz questions.
 * 
 * @package Resources\JS\Pages\Questions
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Trash2, Search, BookOpen } from 'lucide-react';

export default function Index({ questions, filters }) {
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');

    /**
     * Handle search
     */
    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('questions.index'), {
            search: searchQuery || null,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    /**
     * Handle delete question
     */
    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this question?')) {
            router.delete(route('questions.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    /**
     * Get option letter (A, B, C, D)
     */
    const getOptionLetter = (index) => {
        const letters = ['A', 'B', 'C', 'D'];
        return letters[index] || '';
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-slate-900">
                        Theory Quiz Questions
                    </h2>
                    <Link
                        href={route('questions.create')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Question</span>
                    </Link>
                </div>
            }
        >
            <Head title="Questions" />

            <div className="space-y-6">
                {/* Search Section */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                    <form onSubmit={handleSearch} className="flex items-center space-x-4">
                        <div className="flex-1">
                            <label htmlFor="search" className="block text-sm font-bold text-slate-900 mb-2">
                                Search Questions
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    id="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search by question text or options..."
                                    className="w-full pl-10 pr-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm"
                                />
                            </div>
                        </div>
                        <div className="flex items-end">
                            <button
                                type="submit"
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                Search
                            </button>
                        </div>
                    </form>
                </div>

                {/* Questions Table */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-200/50 backdrop-blur-sm">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Question</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Options</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase">Correct Answer</th>
                                    <th className="px-6 py-3 text-right text-xs font-bold text-slate-900 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white/40 divide-y divide-slate-200">
                                {questions.data && questions.data.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <BookOpen className="w-16 h-16 text-slate-400 mb-4" />
                                                <p className="text-slate-700 font-medium text-lg mb-1">No questions found</p>
                                                <p className="text-slate-600 text-sm mb-3">Create your first theory quiz question to get started.</p>
                                                <Link href={route('questions.create')} className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl">
                                                    <BookOpen className="w-4 h-4" />
                                                    <span>Add First Question</span>
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    questions.data && questions.data.map((question) => (
                                        <tr key={question.id} className="hover:bg-white/60 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-medium text-slate-900">{question.question_text}</p>
                                                {question.explanation && (
                                                    <p className="text-xs text-slate-600 mt-1 italic">Explanation: {question.explanation}</p>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1 text-sm text-slate-700">
                                                    <div><span className="font-bold text-slate-900">A:</span> {question.option_a}</div>
                                                    <div><span className="font-bold text-slate-900">B:</span> {question.option_b}</div>
                                                    <div><span className="font-bold text-slate-900">C:</span> {question.option_c}</div>
                                                    <div><span className="font-bold text-slate-900">D:</span> {question.option_d}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    {question.correct_option}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleDelete(question.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {questions.links && questions.links.length > 3 && (
                        <div className="px-6 py-4 border-t border-slate-200">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-700">
                                    Showing {questions.from} to {questions.to} of {questions.total} questions
                                </div>
                                <div className="flex space-x-2">
                                    {questions.links.map((link, index) => (
                                        <button
                                            key={index}
                                            onClick={() => link.url && router.get(link.url)}
                                            disabled={!link.url}
                                            className={`px-3 py-1 rounded-lg text-sm font-medium ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white'
                                                    : link.url
                                                    ? 'bg-white/60 text-slate-900 border border-slate-300 hover:bg-white/80'
                                                    : 'bg-white/40 text-slate-400 cursor-not-allowed'
                                            }`}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

