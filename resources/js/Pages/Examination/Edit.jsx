/**
 * Examination Edit Page - Super Admin
 * 
 * Form for editing examination paper details.
 * 
 * @package Resources\JS\Pages\Examination
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { BookOpen, ArrowLeft, Clock } from 'lucide-react';

export default function Edit({ quiz }) {
    // Safety check
    if (!quiz) {
        return (
            <AuthenticatedLayout>
                <Head title="Edit Examination Paper" />
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-12 text-center">
                    <p className="text-slate-900 font-medium">Examination paper not found.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const { data, setData, patch, processing, errors } = useForm({
        title: quiz?.title || '',
        description: quiz?.description || '',
        time_limit_minutes: quiz?.time_limit_minutes || 60,
        is_active: quiz?.is_active !== undefined ? quiz.is_active : true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        patch(route('examination.update', quiz.id), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold leading-tight text-slate-900">
                        Edit Examination Paper
                    </h2>
                    <Link
                        href={route('examination.show', quiz?.id)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-bold transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                    </Link>
                </div>
            }
        >
            <Head title="Edit Examination Paper" />

            <div className="space-y-6">
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                            <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">Edit Paper Details</h3>
                            <p className="text-sm font-medium text-slate-700">Update title, description, and time limit</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title */}
                        <div>
                            <label htmlFor="title" className="block text-sm font-bold text-slate-900 mb-2">
                                Paper Title <span className="text-red-600">*</span>
                            </label>
                            <input
                                type="text"
                                id="title"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                className="w-full px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm transition-all font-medium"
                                required
                            />
                            {errors.title && (
                                <p className="mt-1 text-sm font-bold text-red-600">{errors.title}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-bold text-slate-900 mb-2">
                                Description
                            </label>
                            <textarea
                                id="description"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                rows={3}
                                className="w-full px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm transition-all resize-none font-medium"
                            />
                            {errors.description && (
                                <p className="mt-1 text-sm font-bold text-red-600">{errors.description}</p>
                            )}
                        </div>

                        {/* Time Limit */}
                        <div>
                            <label htmlFor="time_limit_minutes" className="block text-sm font-bold text-slate-900 mb-2">
                                <div className="flex items-center space-x-2">
                                    <Clock className="w-4 h-4" />
                                    <span>Time Limit (minutes) <span className="text-red-600">*</span></span>
                                </div>
                            </label>
                            <input
                                type="number"
                                id="time_limit_minutes"
                                value={data.time_limit_minutes}
                                onChange={(e) => setData('time_limit_minutes', parseInt(e.target.value) || 60)}
                                min="1"
                                max="300"
                                className="w-full px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm transition-all font-bold"
                                required
                            />
                            {errors.time_limit_minutes && (
                                <p className="mt-1 text-sm font-bold text-red-600">{errors.time_limit_minutes}</p>
                            )}
                        </div>

                        {/* Is Active */}
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="is_active"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="rounded border-slate-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                            />
                            <label htmlFor="is_active" className="ml-2 text-sm font-bold text-slate-900">
                                Make this paper active and available for students
                            </label>
                        </div>

                        {/* Form Actions */}
                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link
                                href={route('examination.show', quiz?.id)}
                                className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-bold transition-all duration-200 border border-white/40"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Updating...' : 'Update Paper'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

