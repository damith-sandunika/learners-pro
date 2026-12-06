import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import QuestionsTable from '@/Components/Questions/QuestionsTable';

export default function Index({ questions, filters }) {
    const [searchQuery, setSearchQuery] = useState(filters?.search || '');

    const handleSearch = (e) => {
        e.preventDefault();
        router.get(route('questions.index'), { search: searchQuery || null }, { preserveState: true, replace: true });
    };

    const handleDelete = (id) => {
        if (confirm('Are you sure you want to delete this question?')) {
            router.delete(route('questions.destroy', id), { preserveScroll: true });
        }
    };

    const addBtn = (
        <Link
            href={route('questions.create')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
        >
            <Plus className="w-3.5 h-3.5" /><span>Add Question</span>
        </Link>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Questions"
            pageSubtitle="Manage theory quiz question bank"
            headerActions={addBtn}
        >
            <Head title="Questions" />

            <div className="space-y-4">
                <div className="rounded-xl bg-white border border-slate-200 shadow-xs p-3.5 sm:p-4">
                    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
                        <div className="flex-1">
                            <label htmlFor="search" className="block text-[11px] font-bold text-slate-600 mb-1">Search Questions</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    id="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search by question text or options..."
                                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                                />
                            </div>
                        </div>
                        <div>
                            <button type="submit" className="w-full sm:w-auto px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all">
                                Search
                            </button>
                        </div>
                    </form>
                </div>

                <QuestionsTable questions={questions} onDelete={handleDelete} />
            </div>
        </AuthenticatedLayout>
    );
}
