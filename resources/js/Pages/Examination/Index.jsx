/**
 * Examination Index Page - Super Admin Paper Management
 * 
 * Lists all examination papers/quizzes with ability to create, edit, and manage questions.
 * 
 * @package Resources\JS\Pages\Examination
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, Plus, Edit, Trash2, Eye, Clock, FileText } from 'lucide-react';
import { useState } from 'react';

export default function Index({ quizzes, filters }) {
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('examination.index'), { search: searchQuery }, { preserveState: true });
    };

    const handleDelete = (quizId) => {
        if (confirm('Are you sure you want to delete this examination paper? All questions will also be deleted.')) {
            router.delete(route('examination.destroy', quizId), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-slate-900">
                        Examination Papers
                    </h2>
                    <Link
                        href={route('examination.create')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Create New Paper</span>
                    </Link>
                </div>
            }
        >
            <Head title="Examination Papers" />

            <div className="space-y-6">
                {/* Search Bar */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4">
                    <form onSubmit={handleSearch} className="flex items-center space-x-4">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search papers..."
                            className="flex-1 px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all"
                        >
                            Search
                        </button>
                    </form>
                </div>

                {/* Papers List */}
                <div className="grid grid-cols-1 gap-6">
                    {quizzes?.data && Array.isArray(quizzes.data) && quizzes.data.length > 0 ? (
                        quizzes.data.map((quiz) => {
                            if (!quiz || !quiz.id) return null;
                            
                            return (
                            <div
                                key={quiz.id}
                                className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6 hover:shadow-xl transition-all"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-3">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                                <BookOpen className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-slate-900">{quiz?.title || 'Untitled Paper'}</h3>
                                                {quiz?.description && (
                                                    <p className="text-sm font-medium text-slate-700 mt-1">{quiz.description}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center space-x-6 mt-4">
                                            <div className="flex items-center space-x-2 text-slate-700">
                                                <Clock className="w-4 h-4" />
                                                <span className="text-sm font-bold">{quiz?.time_limit_minutes || 0} minutes</span>
                                            </div>
                                            <div className="flex items-center space-x-2 text-slate-700">
                                                <FileText className="w-4 h-4" />
                                                <span className="text-sm font-bold">{quiz?.total_questions || (Array.isArray(quiz?.questions) ? quiz.questions.length : 0)} questions</span>
                                            </div>
                                            <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                quiz?.is_active
                                                    ? 'bg-green-100 text-green-800 border border-green-300'
                                                    : 'bg-gray-100 text-gray-800 border border-gray-300'
                                            }`}>
                                                {quiz?.is_active ? 'Active' : 'Inactive'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-2 ml-4">
                                        <Link
                                            href={route('examination.show', quiz?.id)}
                                            className="p-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg transition-all"
                                            title="View & Manage Questions"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </Link>
                                        <Link
                                            href={route('examination.edit', quiz?.id)}
                                            className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                            title="Edit Paper"
                                        >
                                            <Edit className="w-5 h-5" />
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(quiz?.id)}
                                            className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                            title="Delete Paper"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            );
                        })
                    ) : (
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-12 text-center">
                            <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Examination Papers</h3>
                            <p className="text-slate-700 mb-6">Create your first examination paper to get started.</p>
                            <Link
                                href={route('examination.create')}
                                className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all shadow-lg"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Create New Paper</span>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {quizzes?.links && Array.isArray(quizzes.links) && (
                    <div className="flex justify-center">
                        <div className="flex space-x-2">
                            {quizzes.links.map((link, index) => (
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

