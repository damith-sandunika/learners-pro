/**
 * Instructor Logbook Page
 * 
 * Allows instructors to view their students and add progress notes/ratings.
 * 
 * @package Resources\JS\Pages\Instructor
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { BookOpen, GraduationCap, Star, MessageSquare, Calendar, Plus, Eye } from 'lucide-react';

export default function Logbook({ students = [], selectedStudent = null }) {
    const [showForm, setShowForm] = useState(false);
    const [selectedStudentId, setSelectedStudentId] = useState(selectedStudent?.id || null);

    const { data, setData, post, processing, errors, reset } = useForm({
        student_id: selectedStudentId || '',
        skills_covered: [],
        rating: 5,
        instructor_comments: '',
        date: new Date().toISOString().split('T')[0],
    });

    /**
     * Handle student selection
     */
    const handleStudentSelect = (studentId) => {
        setSelectedStudentId(studentId);
        setData('student_id', studentId);
        setShowForm(true);
        reset();
    };

    /**
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!data.student_id) {
            alert('Please select a student first.');
            return;
        }

        post(route('logbooks.store', data.student_id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setShowForm(false);
                setSelectedStudentId(null);
            },
        });
    };

    /**
     * Format date
     */
    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Logbook - Sisira Driving Training School" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6 bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Logbook</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Logbook</p>
                </div>
                </div>

            <div className="space-y-6">
                {/* Header Card */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <BookOpen className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h3 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-900">Student Progress Logbook</h3>
                            <p className="text-sm font-medium text-slate-700">
                                Add progress notes and ratings for your students
                            </p>
                        </div>
                    </div>
                </div>

                {/* Students List */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-white/40">
                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 flex items-center space-x-2">
                            <GraduationCap className="w-6 h-6" />
                            <span>My Students</span>
                        </h3>
                    </div>
                    
                    {students && students.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-white/40">
                                <thead className="bg-white backdrop-blur-sm">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Student Name
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            NIC
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            License Category
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Current Step
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white/20 divide-y divide-white/40">
                                    {students.map((student) => (
                                        <tr key={student.id} className="hover:bg-white/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm font-bold text-slate-900">
                                                    {student.full_name}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm text-slate-900">
                                                    {student.nic || '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm font-bold text-slate-900">
                                                    {student.license_category || '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
                                                    {student.current_step || 'Registration'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-3">
                                                    <Link
                                                        href={route('students.show', student.id)}
                                                        className="inline-flex items-center space-x-1 text-sm font-bold text-blue-600 hover:text-blue-800"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        <span>View Profile</span>
                                                    </Link>
                                                    <button
                                                        onClick={() => handleStudentSelect(student.id)}
                                                        className="inline-flex items-center space-x-1 text-sm font-bold text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        <Plus className="w-4 h-4" />
                                                        <span>Add Note</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <GraduationCap className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <p className="text-slate-700 font-medium text-lg">No students assigned yet.</p>
                            <p className="text-sm text-slate-600 mt-2">Students will appear here once they are assigned to your sessions.</p>
                        </div>
                    )}
                </div>

                {/* Logbook Entry Form */}
                {showForm && (
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                            <MessageSquare className="w-6 h-6" />
                            <span>Add Progress Note</span>
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Selected Student */}
                            {selectedStudentId && (
                                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                                    <p className="text-sm font-bold text-slate-900">
                                        Selected Student: {students.find(s => s.id === selectedStudentId)?.full_name || 'N/A'}
                                    </p>
                                </div>
                            )}

                            {/* Date */}
                            <div>
                                <label htmlFor="date" className="block text-sm font-bold text-slate-900 mb-2">
                                    Date <span className="text-red-600">*</span>
                                </label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                                    <input
                                        type="date"
                                        id="date"
                                        value={data.date}
                                        onChange={(e) => setData('date', e.target.value)}
                                        max={new Date().toISOString().split('T')[0]}
                                        className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                        required
                                    />
                                </div>
                                {errors.date && (
                                    <p className="mt-1 text-sm text-red-600 font-bold">{errors.date}</p>
                                )}
                            </div>

                            {/* Skills Covered */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    Skills Covered <span className="text-red-600">*</span>
                                </label>
                                <div className="space-y-2">
                                    {[
                                        'Parallel Parking',
                                        'Reverse Parking',
                                        'Three Point Turn',
                                        'Roundabout',
                                        'Lane Changing',
                                        'Traffic Signs',
                                        'Highway Driving',
                                        'Night Driving',
                                    ].map((skill) => (
                                        <label key={skill} className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={data.skills_covered.includes(skill)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setData('skills_covered', [...data.skills_covered, skill]);
                                                    } else {
                                                        setData('skills_covered', data.skills_covered.filter(s => s !== skill));
                                                    }
                                                }}
                                                className="w-4 h-4 text-indigo-600 border-slate-400 rounded focus:ring-indigo-500 focus:ring-2"
                                            />
                                            <span className="text-sm font-medium text-slate-900">{skill}</span>
                                        </label>
                                    ))}
                                </div>
                                {errors.skills_covered && (
                                    <p className="mt-1 text-sm text-red-600 font-bold">{errors.skills_covered}</p>
                                )}
                            </div>

                            {/* Rating */}
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    Overall Rating <span className="text-red-600">*</span>
                                </label>
                                <div className="flex items-center space-x-2">
                                    {[1, 2, 3, 4, 5].map((rating) => (
                                        <button
                                            key={rating}
                                            type="button"
                                            onClick={() => setData('rating', rating)}
                                            className={`p-2 rounded-lg transition-all ${
                                                data.rating >= rating
                                                    ? 'bg-yellow-400 text-yellow-900'
                                                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                            }`}
                                        >
                                            <Star className={`w-6 h-6 ${data.rating >= rating ? 'fill-current' : ''}`} />
                                        </button>
                                    ))}
                                    <span className="ml-2 text-sm font-bold text-slate-900">
                                        ({data.rating} / 5)
                                    </span>
                                </div>
                                {errors.rating && (
                                    <p className="mt-1 text-sm text-red-600 font-bold">{errors.rating}</p>
                                )}
                            </div>

                            {/* Instructor Comments */}
                            <div>
                                <label htmlFor="instructor_comments" className="block text-sm font-bold text-slate-900 mb-2">
                                    Instructor Comments
                                </label>
                                <textarea
                                    id="instructor_comments"
                                    value={data.instructor_comments}
                                    onChange={(e) => setData('instructor_comments', e.target.value)}
                                    rows="4"
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none shadow-sm transition-all"
                                    placeholder="Enter your feedback and progress notes..."
                                />
                                {errors.instructor_comments && (
                                    <p className="mt-1 text-sm text-red-600 font-bold">{errors.instructor_comments}</p>
                                )}
                            </div>

                            {/* Form Actions */}
                            <div className="flex items-center space-x-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? 'Saving...' : 'Save Logbook Entry'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setSelectedStudentId(null);
                                        reset();
                                    }}
                                    className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-bold transition-all border border-white/40"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

