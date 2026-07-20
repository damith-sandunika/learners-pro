/**
 * Session Create Page
 * 
 * Form for booking a new practical/theory session for multiple students (Bulk).
 * 
 * @package Resources\JS\Pages\Sessions
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Calendar, Clock, GraduationCap, Car, User, ArrowLeft, Users, Search, CheckCircle2 } from 'lucide-react';

export default function Create({ students, vehicles, instructors, theoryTasks, practicalTasks }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudents, setSelectedStudents] = useState([]);

    const { data, setData, post, processing, errors } = useForm({
        session_type: 'Practical',
        session_date: '',
        start_time: '',
        end_time: '',
        vehicle_id: '',
        instructor_id: '',
        task_names: [],
        task_ids: [],
        student_ids: [],
    });

    /**
     * Handle form submission
     */
    const handleSubmit = (e) => {
        e.preventDefault();

        // Ensure at least one student is selected
        if (selectedStudents.length === 0) {
            alert('Please select at least one student.');
            return;
        }

        // Ensure vehicle is selected for Practical sessions
        if (data.session_type === 'Practical' && !data.vehicle_id) {
            alert('Please select a vehicle for Practical sessions.');
            return;
        }

        // Map selected students to IDs array
        const studentIds = selectedStudents.map(s => s.id);

        // Submit using router.post directly with complete data to ensure student_ids is included
        router.post(route('sessions.bulk'), { ...data, student_ids: studentIds }, {
            preserveScroll: true,
            onSuccess: () => {
                // Return to Index is handled by controller usually, but if not:
                router.get(route('sessions.index'));
            },
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Book Group Session" />

            <div className="max-w-7xl mx-auto mb-4 sm:mb-6">
                <div className="bg-white rounded-md p-4 sm:p-5 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center pointer-events-none opacity-60">
                        <div className="w-24 h-24 bg-blue-50 rotate-45 translate-x-12 rounded-lg"></div>
                        <div className="w-36 h-36 bg-blue-100 rotate-45 translate-x-6 -ml-8 rounded-xl"></div>
                        <div className="w-48 h-48 bg-blue-200 rotate-45 -ml-12 rounded-2xl"></div>
                        <div className="w-32 h-32 bg-blue-300 rotate-45 -ml-16 rounded-lg"></div>
                    </div>
                    <div className="relative z-10 flex-1">
                        <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Book Group Session</h2>
                        <p className="text-slate-400 text-[9px] sm:text-[11px] font-bold uppercase tracking-widest mt-1">Assign multiple students to a session</p>
                    </div>

                    <div className="relative z-10 flex flex-wrap gap-2">
                        <Link
                            href={route('sessions.index')}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40 shadow-sm"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back to Sessions</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-200 bg-slate-50">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
                                <Calendar className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h3 className="text-sm sm:text-lg lg:text-xl font-bold text-slate-900">Session Information</h3>
                                <p className="text-sm text-slate-500 font-medium">Create a new class and assign students</p>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {errors.bulk_booking && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 font-medium">
                                <p className="font-bold mb-1">Error:</p>
                                <p>{errors.bulk_booking}</p>
                            </div>
                        )}
                        {/* Session Type Toggle */}
                        <div className="mb-6">
                            <label className="block text-sm font-bold text-slate-900 mb-3">Session Type</label>
                            <div className="flex space-x-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setData(data => ({ ...data, session_type: 'Theory', vehicle_id: '' }));
                                    }}
                                    className={`flex-1 px-6 py-3 rounded-xl font-black transition-all ${
                                        data.session_type === 'Theory'
                                            ? 'bg-indigo-600 text-white shadow-md'
                                            : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-indigo-300'
                                    }`}
                                >
                                    Theory
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setData('session_type', 'Practical')}
                                    className={`flex-1 px-6 py-3 rounded-xl font-black transition-all ${
                                        data.session_type === 'Practical'
                                            ? 'bg-indigo-600 text-white shadow-md'
                                            : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-indigo-300'
                                    }`}
                                >
                                    Practical
                                </button>
                            </div>
                            {errors.session_type && (
                                <p className="text-xs text-red-600 font-bold mt-1">{errors.session_type}</p>
                            )}
                        </div>

                        {/* Session Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    <Calendar className="w-4 h-4 inline mr-1 text-slate-400" />
                                    Session Date <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.session_date}
                                    onChange={(e) => setData('session_date', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    required
                                />
                                {errors.session_date && (
                                    <p className="text-xs text-red-600 font-bold mt-1">{errors.session_date}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    <User className="w-4 h-4 inline mr-1 text-slate-400" />
                                    Instructor (Optional)
                                </label>
                                <select
                                    value={data.instructor_id}
                                    onChange={(e) => setData('instructor_id', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                >
                                    <option value="">Not Assigned</option>
                                    {instructors?.map((instructor) => (
                                        <option key={instructor.id} value={instructor.id}>
                                            {instructor.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.instructor_id && (
                                    <p className="text-xs text-red-600 font-bold mt-1">{errors.instructor_id}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    <Clock className="w-4 h-4 inline mr-1 text-slate-400" />
                                    Start Time <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="time"
                                    value={data.start_time}
                                    onChange={(e) => setData('start_time', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    required
                                />
                                {errors.start_time && (
                                    <p className="text-xs text-red-600 font-bold mt-1">{errors.start_time}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2">
                                    <Clock className="w-4 h-4 inline mr-1 text-slate-400" />
                                    End Time <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="time"
                                    value={data.end_time}
                                    onChange={(e) => setData('end_time', e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    required
                                />
                                {errors.end_time && (
                                    <p className="text-xs text-red-600 font-bold mt-1">{errors.end_time}</p>
                                )}
                            </div>

                            {/* Vehicle Selection - Only show for Practical sessions */}
                            {data.session_type === 'Practical' && (
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-slate-900 mb-2">
                                        <Car className="w-4 h-4 inline mr-1 text-slate-400" />
                                        Vehicle <span className="text-red-600">*</span>
                                    </label>
                                    <select
                                        value={data.vehicle_id}
                                        onChange={(e) => setData('vehicle_id', e.target.value)}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                        required={data.session_type === 'Practical'}
                                    >
                                        <option value="">Select Vehicle</option>
                                        {vehicles?.map((vehicle) => (
                                            <option key={vehicle.id} value={vehicle.id}>
                                                {vehicle.vehicle_number} - {vehicle.model}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.vehicle_id && (
                                        <p className="text-xs text-red-600 font-bold mt-1">{errors.vehicle_id}</p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="w-full h-px bg-slate-200 my-6"></div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Student Selection */}
                            <div className="flex flex-col h-full">
                                <label className="block text-base font-black text-slate-900 mb-2">
                                    <Users className="w-5 h-5 inline mr-2 text-indigo-600" />
                                    Assign Students <span className="text-red-600">*</span>
                                </label>
                                <p className="text-xs font-medium text-slate-500 mb-4">
                                    Select the students who will be attending this session.
                                </p>
                                
                                {/* Search Box */}
                                <div className="relative mb-3">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Search by Index or Name..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                    />
                                </div>

                                {/* Student List */}
                                <div className="flex-1 max-h-[300px] overflow-y-auto border border-slate-200 rounded-xl bg-white p-2 space-y-1 custom-scrollbar">
                                    {students?.filter(student => {
                                        if (!searchQuery) return true;
                                        const query = searchQuery.toLowerCase();
                                        return (
                                            student.full_name?.toLowerCase().includes(query) ||
                                            student.index_number?.toLowerCase().includes(query)
                                        );
                                    }).map((student) => {
                                        const isSelected = selectedStudents.some(s => s.id === student.id);
                                        return (
                                            <div
                                                key={student.id}
                                                onClick={() => {
                                                    if (isSelected) {
                                                        setSelectedStudents(selectedStudents.filter(s => s.id !== student.id));
                                                    } else {
                                                        setSelectedStudents([...selectedStudents, student]);
                                                    }
                                                }}
                                                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                                    isSelected
                                                        ? 'bg-indigo-50 border-indigo-500'
                                                        : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-300'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="font-bold text-slate-900 text-sm leading-tight">{student.full_name}</p>
                                                        {student.index_number && (
                                                            <p className="text-xs font-medium text-slate-500 mt-0.5">Index: {student.index_number}</p>
                                                        )}
                                                    </div>
                                                    {isSelected ? (
                                                        <CheckCircle2 className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                                    ) : (
                                                        <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex-shrink-0"></div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {selectedStudents.length > 0 && (
                                    <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg flex items-center justify-between">
                                        <p className="text-sm font-bold text-indigo-900">
                                            {selectedStudents.length} student(s) selected
                                        </p>
                                        <button 
                                            type="button" 
                                            onClick={() => setSelectedStudents([])}
                                            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
                                        >
                                            Clear All
                                        </button>
                                    </div>
                                )}

                                {errors.student_ids && (
                                    <p className="text-xs text-red-600 font-bold mt-2">{errors.student_ids}</p>
                                )}
                            </div>

                            {/* Task Selection */}
                            <div className="flex flex-col h-full border-t md:border-t-0 md:border-l border-slate-200 pt-6 md:pt-0 md:pl-8">
                                <label className="block text-base font-black text-slate-900 mb-2">
                                    <GraduationCap className="w-5 h-5 inline mr-2 text-indigo-600" />
                                    Assign Tasks (Optional)
                                </label>
                                <p className="text-xs font-medium text-slate-500 mb-4">
                                    Selected tasks will be automatically marked as completed for all selected students in this session.
                                </p>
                                
                                <div className="flex-1 max-h-[350px] overflow-y-auto border border-slate-200 rounded-xl bg-slate-50 p-3 space-y-1 custom-scrollbar">
                                    {data.session_type === 'Theory' ? (
                                        theoryTasks && theoryTasks.length > 0 ? (
                                            theoryTasks.map((task) => (
                                                <label key={task.id} className="flex items-center space-x-3 p-2.5 hover:bg-white rounded-lg cursor-pointer transition-colors border border-transparent hover:border-slate-200">
                                                    <input
                                                        type="checkbox"
                                                        value={task.id}
                                                        checked={(data.task_ids || []).includes(task.id)}
                                                        onChange={(e) => {
                                                            const currentIds = data.task_ids || [];
                                                            if (e.target.checked) {
                                                                setData('task_ids', [...currentIds, task.id]);
                                                            } else {
                                                                setData('task_ids', currentIds.filter(id => id !== task.id));
                                                            }
                                                        }}
                                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="text-sm font-bold text-slate-700">{task.task_name}</span>
                                                </label>
                                            ))
                                        ) : (
                                            <div className="p-6 text-center text-slate-400">
                                                <p className="text-sm font-bold">No theory tasks available.</p>
                                            </div>
                                        )
                                    ) : (
                                        practicalTasks && practicalTasks.length > 0 ? (
                                            practicalTasks.map((taskName, index) => (
                                                <label key={index} className="flex items-center space-x-3 p-2.5 hover:bg-white rounded-lg cursor-pointer transition-colors border border-transparent hover:border-slate-200">
                                                    <input
                                                        type="checkbox"
                                                        value={taskName}
                                                        checked={(data.task_names || []).includes(taskName)}
                                                        onChange={(e) => {
                                                            const currentNames = data.task_names || [];
                                                            if (e.target.checked) {
                                                                setData('task_names', [...currentNames, taskName]);
                                                            } else {
                                                                setData('task_names', currentNames.filter(name => name !== taskName));
                                                            }
                                                        }}
                                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                                    />
                                                    <span className="text-sm font-bold text-slate-700">{taskName}</span>
                                                </label>
                                            ))
                                        ) : (
                                            <div className="p-6 text-center text-slate-400">
                                                <p className="text-sm font-bold">No practical tasks available.</p>
                                            </div>
                                        )
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Submit Buttons */}
                        <div className="flex items-center justify-end space-x-4 pt-8 border-t border-slate-200 mt-8">
                            <Link
                                href={route('sessions.index')}
                                className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all duration-200"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={processing || selectedStudents.length === 0 || (data.session_type === 'Practical' && !data.vehicle_id)}
                                className="px-8 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-black transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {processing ? 'Booking...' : `Book ${selectedStudents.length} ${data.session_type} Session(s)`}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
