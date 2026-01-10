/**
 * Student Progress Page
 * 
 * Shows 4-step progress stepper with current stage details.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import ProgressStepper from '@/Components/ProgressStepper';
import { CheckCircle2, Clock, FileText, BookOpen, Car, Award } from 'lucide-react';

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
                    <p className="text-slate-900 font-medium">Student profile not found.</p>
                </div>
            </AuthenticatedLayout>
        );
    }

    const currentStep = student.current_step || 'registration';
    const completedTasks = student.tasks?.filter(t => t.is_completed) || [];
    const totalTasks = student.tasks?.length || 0;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-slate-900">
                    My Progress
                </h2>
            }
        >
            <Head title="My Progress - Sisira Driving Training School" />

            <div className="space-y-6">
                {/* Progress Stepper */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                    <ProgressStepper 
                        currentStep={currentStep}
                        isStudent={true}
                    />
                </div>

                {/* Current Step Details */}
                {currentStep === 'registration' && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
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
                                    <span className={`font-bold ${
                                        student.nic_verified ? 'text-green-900' : 'text-slate-900'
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
                                    <span className={`font-bold ${
                                        student.medical_verified ? 'text-green-900' : 'text-slate-900'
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
                                    <span className={`font-bold ${
                                        student.application_verified ? 'text-green-900' : 'text-slate-900'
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

                {currentStep === 'written_exam' && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                            <BookOpen className="w-6 h-6" />
                            <span>Written Exam Status</span>
                        </h3>
                        <div className="space-y-4">
                            {student.exam_scheduled_date && (
                                <div className="p-4 bg-blue-50 border-2 border-blue-300 rounded-lg">
                                    <p className="text-sm font-bold text-slate-900 mb-1">Exam Scheduled Date:</p>
                                    <p className="text-lg font-bold text-blue-700">{formatDate(student.exam_scheduled_date)}</p>
                                </div>
                            )}
                            
                            {student.exam_status && (
                                <div className={`p-4 rounded-lg border-2 ${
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
                                <div className="p-4 bg-white/50 border border-slate-300 rounded-lg">
                                    <p className="text-sm font-bold text-slate-900 mb-1">Exam Date:</p>
                                    <p className="text-lg font-bold text-slate-900">{formatDate(student.written_exam_date)}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {currentStep === 'trial' && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                            <Car className="w-6 h-6" />
                            <span>Practical Tasks Checklist</span>
                        </h3>
                        
                        {totalTasks > 0 ? (
                            <div className="space-y-3">
                                {student.tasks?.map((task) => (
                                    <div
                                        key={task.id}
                                        className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                                            task.is_completed
                                                ? 'bg-green-50 border-green-300'
                                                : 'bg-slate-50 border-slate-300'
                                        }`}
                                    >
                                        <div className="flex items-center space-x-3 flex-1">
                                            {task.is_completed ? (
                                                <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
                                            ) : (
                                                <Clock className="w-6 h-6 text-slate-400 flex-shrink-0" />
                                            )}
                                            <div className="flex-1">
                                                <span className={`font-bold ${
                                                    task.is_completed ? 'text-green-900' : 'text-slate-900'
                                                }`}>
                                                    {task.task_name || `Task ${task.order}`}
                                                </span>
                                                {task.completed_at && (
                                                    <p className="text-xs text-slate-600 mt-1">
                                                        Completed on {formatDate(task.completed_at)}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <span className={`text-sm font-bold ${
                                            task.is_completed ? 'text-green-700' : 'text-slate-600'
                                        }`}>
                                            {task.is_completed ? 'Completed' : 'Pending'}
                                        </span>
                                    </div>
                                ))}
                                
                                <div className="mt-6 p-4 bg-indigo-50 border-2 border-indigo-300 rounded-lg">
                                    <p className="text-sm font-bold text-slate-900">
                                        Progress: {completedTasks.length} / {totalTasks} tasks completed
                                    </p>
                                    <div className="mt-2 w-full bg-slate-200 rounded-full h-2">
                                        <div
                                            className="bg-indigo-600 h-2 rounded-full transition-all"
                                            style={{ width: `${(completedTasks.length / totalTasks) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <Car className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                <p className="text-slate-700 font-medium">No tasks assigned yet.</p>
                            </div>
                        )}

                        {student.trial_date && (
                            <div className="mt-6 p-4 bg-white/50 border border-slate-300 rounded-lg">
                                <p className="text-sm font-bold text-slate-900 mb-1">Trial Date:</p>
                                <p className="text-lg font-bold text-slate-900">{formatDate(student.trial_date)}</p>
                                {student.trial_status && (
                                    <p className="text-sm font-bold text-slate-700 mt-2">
                                        Status: <span className={student.trial_status === 'Passed' ? 'text-green-700' : 'text-slate-700'}>
                                            {student.trial_status}
                                        </span>
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {currentStep === 'license_issued' && (
                    <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6">
                        <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center space-x-2">
                            <Award className="w-6 h-6" />
                            <span>License Status</span>
                        </h3>
                        
                        <div className="text-center py-8">
                            <div className="text-6xl mb-4">🎊</div>
                            <h4 className="text-2xl font-bold text-slate-900 mb-4">Congratulations!</h4>
                            <p className="text-lg font-bold text-slate-900 mb-6">
                                Your license has been issued successfully.
                            </p>
                            
                            {student.license_issued_date && (
                                <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg inline-block">
                                    <p className="text-sm font-bold text-slate-900 mb-1">License Issued Date:</p>
                                    <p className="text-lg font-bold text-green-700">{formatDate(student.license_issued_date)}</p>
                                </div>
                            )}

                            {student.license_pickup_date && (
                                <div className="mt-4 p-4 bg-blue-50 border-2 border-blue-300 rounded-lg inline-block">
                                    <p className="text-sm font-bold text-slate-900 mb-1">Pick-up Date:</p>
                                    <p className="text-lg font-bold text-blue-700">{formatDate(student.license_pickup_date)}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

