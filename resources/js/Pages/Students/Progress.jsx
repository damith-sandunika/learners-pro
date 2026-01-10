/**
 * Student Progress Page
 * 
 * Shows 4-step progress stepper with detailed current stage information.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import ProgressStepper from '@/Components/ProgressStepper';
import { CheckCircle2, Clock, FileText, BookOpen, Car, Award, ClipboardList } from 'lucide-react';

export default function Progress({ student, categoryTasks = [] }) {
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

    if (!student) {
        return (
            <AuthenticatedLayout>
                <Head title="My Progress - Sisira Driving Training School" />
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-12 text-center">
                    <p className="text-slate-900 font-bold">Student profile not found.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const currentStep = student.current_step || 'registration';

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl md:text-2xl font-bold leading-tight text-slate-900">
                    My Progress - Sisira Driving Training School
                </h2>
            }
        >
            <Head title="My Progress - Sisira Driving Training School" />

            <div className="space-y-6">
                {/* Progress Stepper */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-4 md:p-6">
                    <ProgressStepper 
                        currentStep={currentStep}
                        isStudent={true}
                    />
                </div>

                {/* Registration Tab Content */}
                {currentStep === 'registration' && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6">
                        <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                            <FileText className="w-6 h-6" />
                            <span>Registration Documents</span>
                        </h3>
                        <div className="space-y-4">
                            <div className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                                student.nic_verified
                                    ? 'bg-green-50 border-green-300'
                                    : 'bg-slate-50 border-slate-300'
                            }`}>
                                <div className="flex items-center space-x-3">
                                    {student.nic_verified ? (
                                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                                    ) : (
                                        <Clock className="w-6 h-6 text-slate-400" />
                                    )}
                                    <span className={`font-bold text-slate-900 ${
                                        student.nic_verified ? 'text-green-900' : ''
                                    }`}>
                                        NIC Copy
                                    </span>
                                </div>
                                <span className={`text-sm font-bold ${
                                    student.nic_verified ? 'text-green-700' : 'text-slate-600'
                                }`}>
                                    {student.nic_verified ? 'Verified' : 'Pending'}
                                </span>
                            </div>

                            <div className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                                student.medical_verified
                                    ? 'bg-green-50 border-green-300'
                                    : 'bg-slate-50 border-slate-300'
                            }`}>
                                <div className="flex items-center space-x-3">
                                    {student.medical_verified ? (
                                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                                    ) : (
                                        <Clock className="w-6 h-6 text-slate-400" />
                                    )}
                                    <span className={`font-bold text-slate-900 ${
                                        student.medical_verified ? 'text-green-900' : ''
                                    }`}>
                                        Medical Report
                                    </span>
                                </div>
                                <span className={`text-sm font-bold ${
                                    student.medical_verified ? 'text-green-700' : 'text-slate-600'
                                }`}>
                                    {student.medical_verified ? 'Verified' : 'Pending'}
                                </span>
                            </div>

                            <div className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                                student.application_verified
                                    ? 'bg-green-50 border-green-300'
                                    : 'bg-slate-50 border-slate-300'
                            }`}>
                                <div className="flex items-center space-x-3">
                                    {student.application_verified ? (
                                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                                    ) : (
                                        <Clock className="w-6 h-6 text-slate-400" />
                                    )}
                                    <span className={`font-bold text-slate-900 ${
                                        student.application_verified ? 'text-green-900' : ''
                                    }`}>
                                        Application Form
                                    </span>
                                </div>
                                <span className={`text-sm font-bold ${
                                    student.application_verified ? 'text-green-700' : 'text-slate-600'
                                }`}>
                                    {student.application_verified ? 'Verified' : 'Pending'}
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Written Exam Tab Content */}
                {currentStep === 'written_exam' && (
                    <div className="space-y-6">
                        {/* Exam Date Countdown */}
                        {student.exam_scheduled_date && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-4">📝 Written Exam Date</h3>
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-lg font-bold text-slate-900">
                                        {formatDate(student.exam_scheduled_date)}
                                    </p>
                                    {(() => {
                                        const examDate = new Date(student.exam_scheduled_date);
                                        const now = new Date();
                                        const diff = examDate - now;
                                        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                                        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                                        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                        
                                        if (diff < 0) {
                                            return (
                                                <div className="px-4 py-2 bg-red-50 border-2 border-red-300 rounded-lg">
                                                    <p className="text-base font-bold text-red-700">⏰ Past Due</p>
                                                </div>
                                            );
                                        }
                                        
                                        return (
                                            <div className="grid grid-cols-3 gap-2 md:gap-4">
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{days}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Days</p>
                                                </div>
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{hours}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Hours</p>
                                                </div>
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{minutes}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Minutes</p>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        )}
                        
                        {student.exam_status && (
                            <div className={`rounded-2xl p-6 border-2 ${
                                student.exam_status === 'Passed'
                                    ? 'bg-green-50 border-green-300'
                                    : student.exam_status === 'Failed'
                                    ? 'bg-red-50 border-red-300'
                                    : 'bg-slate-50 border-slate-300'
                            }`}>
                                <p className="text-sm font-bold text-slate-900 mb-1">Exam Status:</p>
                                <p className={`text-lg font-bold ${
                                    student.exam_status === 'Passed'
                                        ? 'text-green-700'
                                        : student.exam_status === 'Failed'
                                        ? 'text-red-700'
                                        : 'text-slate-700'
                                }`}>
                                    {student.exam_status}
                                </p>
                            </div>
                        )}

                        {student.written_exam_date && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6">
                                <p className="text-sm font-bold text-slate-900 mb-1">Exam Date:</p>
                                <p className="text-lg font-bold text-slate-900">{formatDate(student.written_exam_date)}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Trial Tab Content */}
                {currentStep === 'trial' && (
                    <div className="space-y-6">
                        {/* Trial Date Countdown */}
                        {student.trial_date && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-4">🚗 Trial Date</h3>
                                <div className="flex items-center justify-between mb-4">
                                    <p className="text-lg font-bold text-slate-900">
                                        {formatDate(student.trial_date)}
                                    </p>
                                    {(() => {
                                        const trialDate = new Date(student.trial_date);
                                        const now = new Date();
                                        const diff = trialDate - now;
                                        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                                        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                                        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                        
                                        if (diff < 0) {
                                            return (
                                                <div className="px-4 py-2 bg-red-50 border-2 border-red-300 rounded-lg">
                                                    <p className="text-base font-bold text-red-700">⏰ Past Due</p>
                                                </div>
                                            );
                                        }
                                        
                                        return (
                                            <div className="grid grid-cols-3 gap-2 md:gap-4">
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{days}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Days</p>
                                                </div>
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{hours}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Hours</p>
                                                </div>
                                                <div className="bg-white/70 backdrop-blur-sm border-2 border-indigo-300 rounded-xl p-3 text-center">
                                                    <p className="text-xl md:text-2xl font-bold text-indigo-700">{minutes}</p>
                                                    <p className="text-xs font-bold text-slate-900 mt-1">Minutes</p>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                                {student.trial_status && (
                                    <div className="mt-4 p-4 bg-slate-50 border border-slate-300 rounded-lg">
                                        <p className="text-sm font-bold text-slate-900 mb-1">Trial Status:</p>
                                        <p className={`text-lg font-bold ${
                                            student.trial_status === 'Passed' ? 'text-green-700' : 'text-slate-700'
                                        }`}>
                                            {student.trial_status}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {/* Complete Practical Task Checklist */}
                        {categoryTasks && categoryTasks.length > 0 && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-slate-300 shadow-lg p-6 md:p-8">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-2xl font-bold text-slate-900 flex items-center space-x-3">
                                        <ClipboardList className="w-7 h-7 text-indigo-600" />
                                        <span>Complete Practical Task Checklist</span>
                                    </h3>
                                    <div className="px-4 py-2 bg-indigo-100/80 border border-indigo-300 rounded-xl">
                                        <p className="text-sm font-bold text-slate-900">
                                            {categoryTasks.filter(ct => {
                                                const studentTask = student.tasks?.find(st => st.task_name === ct.task_name);
                                                return studentTask?.is_completed === true;
                                            }).length} / {categoryTasks.length} Completed
                                        </p>
                                    </div>
                                </div>
                                
                                {/* All Tasks Combined - Single Unified List */}
                                <div className="space-y-3">
                                    {categoryTasks.map((ct, index) => {
                                        const studentTask = student.tasks?.find(st => st.task_name === ct.task_name);
                                        const isCompleted = studentTask?.is_completed === true;
                                        
                                        return (
                                            <div
                                                key={ct.id}
                                                className={`border-2 rounded-xl p-4 md:p-5 shadow-sm transition-all ${
                                                    isCompleted
                                                        ? 'bg-green-50/90 border-green-400'
                                                        : 'bg-orange-50/80 border-orange-300'
                                                }`}
                                            >
                                                <div className="flex items-start space-x-3">
                                                    {/* Checkmark or Clock Icon */}
                                                    {isCompleted ? (
                                                        <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-full border-2 border-orange-500 flex-shrink-0 mt-0.5" />
                                                    )}
                                                    
                                                    <div className="flex-1">
                                                        {/* Task Name and Number */}
                                                        <div className="flex items-center space-x-2 mb-1">
                                                            <span className="text-xs font-bold text-slate-600">
                                                                Task {index + 1}
                                                            </span>
                                                            <h5 className={`text-base md:text-lg font-bold ${
                                                                isCompleted ? 'text-green-900' : 'text-slate-900'
                                                            }`}>
                                                                {ct.task_name}
                                                            </h5>
                                                            {isCompleted && (
                                                                <span className="text-green-600 font-bold">✅</span>
                                                            )}
                                                        </div>
                                                        
                                                        {/* Task Description */}
                                                        {ct.description && (
                                                            <p className="text-sm text-slate-700 mb-2 ml-8">
                                                                {ct.description}
                                                            </p>
                                                        )}
                                                        
                                                        {/* Completion Info */}
                                                        {isCompleted && studentTask?.completed_by && (
                                                            <div className="mt-2 ml-8 p-2 bg-white/60 rounded-lg border border-green-200">
                                                                <p className="text-xs font-semibold text-slate-900">
                                                                    ✅ Completed by <span className="font-bold text-green-900">{studentTask.completed_by?.name || 'Unknown'}</span>
                                                                    {studentTask?.completed_at && (
                                                                        <span className="ml-2 text-slate-600">
                                                                            on {new Date(studentTask.completed_at).toLocaleDateString('en-US', {
                                                                                year: 'numeric',
                                                                                month: 'short',
                                                                                day: 'numeric'
                                                                            })}
                                                                        </span>
                                                                    )}
                                                                </p>
                                                                {studentTask?.instructor_notes && (
                                                                    <p className="text-xs text-slate-700 mt-1 italic">
                                                                        Notes: {studentTask.instructor_notes}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        )}
                                                        
                                                        {/* Pending Status */}
                                                        {!isCompleted && (
                                                            <div className="mt-2 ml-8">
                                                                <p className="text-xs font-semibold text-orange-700">
                                                                    ⭕ Pending
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                
                                {/* Completion Status Message */}
                                {categoryTasks.filter(ct => {
                                    const studentTask = student.tasks?.find(st => st.task_name === ct.task_name);
                                    return studentTask?.is_completed === true;
                                }).length === categoryTasks.length && (
                                    <div className="mt-6 text-center py-6 bg-green-100/80 border-2 border-green-400 rounded-xl">
                                        <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-3" />
                                        <p className="text-xl font-bold text-slate-900 mb-2">🎉 All Tasks Completed!</p>
                                        <p className="text-sm font-semibold text-slate-700">You're ready for the next step in your journey.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* License Issued Tab Content */}
                {currentStep === 'license_issued' && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6 md:p-12 text-center">
                        {!student.license_pickup_date ? (
                            <div className="space-y-4">
                                <p className="text-xl md:text-2xl font-bold text-slate-900 mb-2">
                                    🎉 Congratulations! You have finished your tasks. Waiting for your license issue.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4 md:space-y-6">
                                <p className="text-xl md:text-2xl font-bold text-slate-900 mb-4">
                                    ✅ Your license is ready! Please come and pick it up on {formatDate(student.license_pickup_date)}.
                                </p>
                                
                                {/* Pick-up Date in Green Glass Box with Countdown */}
                                <div className="mt-4 md:mt-6 rounded-2xl bg-green-50/80 backdrop-blur-xl border-2 border-green-300 shadow-lg p-4 md:p-6 text-center max-w-3xl mx-auto">
                                    <div className="mb-4">
                                        <p className="text-sm font-bold text-slate-900 mb-2">📅 Pick-up Date</p>
                                        <p className="text-xl md:text-2xl font-bold text-green-700 mb-4">
                                            {formatDate(student.license_pickup_date)}
                                        </p>
                                    </div>
                                    
                                    {/* Countdown Timer */}
                                    <div>
                                        <h3 className="text-base md:text-lg font-bold text-slate-900 mb-3">⏰ Countdown</h3>
                                        {(() => {
                                            const pickupDate = new Date(student.license_pickup_date);
                                            const now = new Date();
                                            const diff = pickupDate - now;
                                            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                                            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                                            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                            
                                            if (diff < 0) {
                                                return (
                                                    <div className="p-4 bg-red-50 border-2 border-red-300 rounded-lg">
                                                        <p className="text-xl md:text-2xl font-bold text-red-700 mb-2">⏰ Past Due</p>
                                                        <p className="text-base md:text-lg font-bold text-slate-900">Pick-up date has passed</p>
                                                    </div>
                                                );
                                            }
                                            
                                            return (
                                                <div className="grid grid-cols-3 gap-2 md:gap-4 max-w-xl mx-auto">
                                                    <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                        <p className="text-xl md:text-3xl font-bold text-green-700">{days}</p>
                                                        <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">Days</p>
                                                    </div>
                                                    <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                        <p className="text-xl md:text-3xl font-bold text-green-700">{hours}</p>
                                                        <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">Hours</p>
                                                    </div>
                                                    <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-4">
                                                        <p className="text-xl md:text-3xl font-bold text-green-700">{minutes}</p>
                                                        <p className="text-xs md:text-sm font-bold text-slate-900 mt-1">Minutes</p>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {/* License Info Cards */}
                        <div className="mt-6 md:mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                            <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                <Award className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                <h3 className="font-bold text-slate-900 mb-1">License Category</h3>
                                <p className="text-lg font-bold text-slate-700">{student.license_category || 'N/A'}</p>
                            </div>
                            {student.license_issued_date && (
                                <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                    <Award className="w-8 h-8 text-green-600 mx-auto mb-2" />
                                    <h3 className="font-bold text-slate-900 mb-1">License Issued Date</h3>
                                    <p className="text-lg font-bold text-slate-700">{formatDate(student.license_issued_date)}</p>
                                </div>
                            )}
                            <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                                <h3 className="font-bold text-slate-900 mb-1">Status</h3>
                                <p className="text-lg font-bold text-green-700">Completed</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
