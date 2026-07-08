/**
 * Session Create Page
 * 
 * Form for booking a new practical session.
 * 
 * @package Resources\JS\Pages\Sessions
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';
import { Calendar, Clock, GraduationCap, Car, User, ArrowLeft } from 'lucide-react';

export default function Create({ students, vehicles, instructors }) {
    const { data, setData, post, processing, errors } = useForm({
        student_id: '',
        vehicle_id: '',
        instructor_id: '',
        session_date: '',
        start_time: '',
        end_time: '',
        notes: '',
    });

    /**
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('sessions.store'), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            
        >
            <Head title="Book Session" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                    <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                    <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                    <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                    <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                </div>
                <div className="relative z-10 flex-1">
                    <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Book Session</h2>
                    <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Manage Book Session</p>
                </div>
                
                    <div className="relative z-10 hidden lg:flex flex-wrap gap-2">
                        <Link
                        href={route('sessions.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Sessions</span>
                    </Link>
                    </div>
                </div>
                {/* Mobile & Tablet Action Buttons */}
                <div className="flex lg:hidden justify-end mt-4">
                    <div className="flex flex-wrap gap-2">
                        <Link
                        href={route('sessions.index')}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Sessions</span>
                    </Link>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                            <Calendar className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Session Information</h3>
                            <p className="text-sm text-slate-700">Book a new practical driving session</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Session Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Student */}
                            <div>
                                <label htmlFor="student_id" className="block text-sm font-medium text-slate-900 mb-2">
                                    <GraduationCap className="w-4 h-4 inline mr-2" />
                                    Student <span className="text-red-600">*</span>
                                </label>
                                <select
                                    id="student_id"
                                    value={data.student_id}
                                    onChange={(e) => setData('student_id', e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                >
                                    <option value="">Select Student</option>
                                    {students?.map((student) => (
                                        <option key={student.id} value={student.id}>
                                            {student.full_name}
                                        </option>
                                    ))}
                                </select>
                                {errors.student_id && (
                                    <p className="mt-1 text-sm text-red-600">{errors.student_id}</p>
                                )}
                            </div>

                            {/* Vehicle */}
                            <div>
                                <label htmlFor="vehicle_id" className="block text-sm font-medium text-slate-900 mb-2">
                                    <Car className="w-4 h-4 inline mr-2" />
                                    Vehicle <span className="text-red-600">*</span>
                                </label>
                                <select
                                    id="vehicle_id"
                                    value={data.vehicle_id}
                                    onChange={(e) => setData('vehicle_id', e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                >
                                    <option value="">Select Vehicle</option>
                                    {vehicles?.map((vehicle) => (
                                        <option key={vehicle.id} value={vehicle.id}>
                                            {vehicle.vehicle_number} - {vehicle.model} ({vehicle.type})
                                        </option>
                                    ))}
                                </select>
                                {errors.vehicle_id && (
                                    <p className="mt-1 text-sm text-red-600">{errors.vehicle_id}</p>
                                )}
                            </div>

                            {/* Instructor */}
                            <div>
                                <label htmlFor="instructor_id" className="block text-sm font-medium text-slate-900 mb-2">
                                    <User className="w-4 h-4 inline mr-2" />
                                    Instructor
                                </label>
                                <select
                                    id="instructor_id"
                                    value={data.instructor_id}
                                    onChange={(e) => setData('instructor_id', e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                >
                                    <option value="">Not Assigned</option>
                                    {instructors?.map((instructor) => (
                                        <option key={instructor.id} value={instructor.id}>
                                            {instructor.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.instructor_id && (
                                    <p className="mt-1 text-sm text-red-600">{errors.instructor_id}</p>
                                )}
                            </div>

                            {/* Session Date */}
                            <div>
                                <label htmlFor="session_date" className="block text-sm font-medium text-slate-900 mb-2">
                                    <Calendar className="w-4 h-4 inline mr-2" />
                                    Session Date <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="date"
                                    id="session_date"
                                    value={data.session_date}
                                    onChange={(e) => setData('session_date', e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                />
                                {errors.session_date && (
                                    <p className="mt-1 text-sm text-red-600">{errors.session_date}</p>
                                )}
                            </div>

                            {/* Start Time */}
                            <div>
                                <label htmlFor="start_time" className="block text-sm font-medium text-slate-900 mb-2">
                                    <Clock className="w-4 h-4 inline mr-2" />
                                    Start Time <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="time"
                                    id="start_time"
                                    value={data.start_time}
                                    onChange={(e) => setData('start_time', e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                />
                                {errors.start_time && (
                                    <p className="mt-1 text-sm text-red-600">{errors.start_time}</p>
                                )}
                            </div>

                            {/* End Time */}
                            <div>
                                <label htmlFor="end_time" className="block text-sm font-medium text-slate-900 mb-2">
                                    <Clock className="w-4 h-4 inline mr-2" />
                                    End Time <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="time"
                                    id="end_time"
                                    value={data.end_time}
                                    onChange={(e) => setData('end_time', e.target.value)}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                />
                                {errors.end_time && (
                                    <p className="mt-1 text-sm text-red-600">{errors.end_time}</p>
                                )}
                            </div>

                            {/* Notes */}
                            <div className="md:col-span-2">
                                <label htmlFor="notes" className="block text-sm font-medium text-slate-900 mb-2">
                                    Notes
                                </label>
                                <textarea
                                    id="notes"
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2 bg-white backdrop-blur-sm border border-white/40 rounded-lg text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                                    placeholder="Additional notes or remarks..."
                                />
                                {errors.notes && (
                                    <p className="mt-1 text-sm text-red-600">{errors.notes}</p>
                                )}
                            </div>
                        </div>

                        {/* Form Actions */}
                        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-200">
                            <Link
                                href={route('sessions.index')}
                                className="px-6 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Booking...' : 'Book Session'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
