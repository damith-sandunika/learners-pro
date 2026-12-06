import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Calendar, ArrowLeft } from 'lucide-react';
import SessionDetailsFields from '@/Components/Sessions/SessionDetailsFields';
import SessionStudentAndTaskPicker from '@/Components/Sessions/SessionStudentAndTaskPicker';

export default function Create({ students, vehicles, instructors, theoryTasks, practicalTasks, initialType = 'Practical' }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudents, setSelectedStudents] = useState([]);

    const { data, setData, processing, errors } = useForm({
        session_type: initialType,
        session_date: '',
        start_time: '',
        end_time: '',
        vehicle_id: '',
        instructor_id: '',
        task_names: [],
        task_ids: [],
        student_ids: [],
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (selectedStudents.length === 0) {
            alert('Please select at least one student.');
            return;
        }
        if (data.session_type === 'Practical' && !data.vehicle_id) {
            alert('Please select a vehicle for Practical sessions.');
            return;
        }
        router.post(route('sessions.bulk'), { ...data, student_ids: selectedStudents.map(s => s.id) }, {
            preserveScroll: true,
            onSuccess: () => router.get(route('sessions.index')),
        });
    };

    const backLink = (
        <div className="flex flex-wrap items-center gap-2">
            <Link
                href={route('sessions.theory')}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all"
            >
                Theory Lessons
            </Link>
            <Link
                href={route('sessions.practice')}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all"
            >
                Practice Lessons
            </Link>
            <Link
                href={route('sessions.index')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition-all"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Sessions</span>
            </Link>
        </div>
    );

    return (
        <AuthenticatedLayout
            pageTitle="Book Group Session"
            pageSubtitle="Assign multiple students to a theory or practical driving session"
            headerActions={backLink}
        >
            <Head title="Book Group Session" />

            <div className="w-full">
                <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
                    <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-slate-900">Session Information</h3>
                            <p className="text-[11px] text-slate-500">Create a new class and assign students</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
                        {errors.bulk_booking && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 font-medium">
                                <p className="font-bold mb-1">Error:</p>
                                <p>{errors.bulk_booking}</p>
                            </div>
                        )}

                        <SessionDetailsFields data={data} setData={setData} errors={errors} instructors={instructors} vehicles={vehicles} />
                        <div className="w-full h-px bg-slate-200 my-6" />
                        <SessionStudentAndTaskPicker
                            students={students}
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                            selectedStudents={selectedStudents}
                            setSelectedStudents={setSelectedStudents}
                            data={data}
                            setData={setData}
                            errors={errors}
                            theoryTasks={theoryTasks}
                            practicalTasks={practicalTasks}
                        />

                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                            <Link href={route('sessions.index')} className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all duration-200">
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
