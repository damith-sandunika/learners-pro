/**
 * Examination Create Page - Super Admin
 * 
 * Form for creating a new examination paper (Step 1: Add Title and Time Limit).
 * 
 * @package Resources\JS\Pages\Examination
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { BookOpen, ArrowLeft, Clock } from 'lucide-react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        time_limit_minutes: 60,
        is_active: true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('examination.store'), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Create Examination Paper" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Create Examination Paper</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Create Examination Paper</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('examination.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('examination.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                    </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Step 1: Create Paper</h3>
                            <p className="text-sm text-slate-700">Add title and time limit. You'll add questions in the next step.</p>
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
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm transition-all"
                                placeholder="e.g., Theory Test - Category B"
                                required
                            />
                            {errors.title && (
                                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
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
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm transition-all resize-none"
                                placeholder="Optional description for this examination paper..."
                            />
                            {errors.description && (
                                <p className="mt-1 text-sm text-red-600">{errors.description}</p>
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
                                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm transition-all"
                                required
                            />
                            {errors.time_limit_minutes && (
                                <p className="mt-1 text-sm text-red-600">{errors.time_limit_minutes}</p>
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
                            <label htmlFor="is_active" className="ml-2 text-sm font-medium text-slate-900">
                                Make this paper active and available for students
                            </label>
                        </div>

                        {/* Form Actions */}
                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link
                                href={route('examination.index')}
                                className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Creating...' : 'Create Paper & Add Questions'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

