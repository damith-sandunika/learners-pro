/**
 * Progress Stepper Component
 * 
 * Visual horizontal stepper showing student progress through 4 steps.
 * 
 * @package Resources\JS\Components
 */

import { CheckCircle2, Clock, FileText, Car, Award } from 'lucide-react';

export default function ProgressStepper({ currentStep, isStudent = false }) {
    const steps = [
        {
            id: 'registration',
            label: 'Registration',
            emoji: '📌',
            icon: FileText,
        },
        {
            id: 'written_exam',
            label: 'Written Exam',
            emoji: '📝',
            icon: FileText,
        },
        {
            id: 'trial',
            label: 'Trial',
            emoji: '🚗',
            icon: Car,
        },
        {
            id: 'license_issued',
            label: 'License Issued',
            emoji: '✅',
            icon: Award,
        },
    ];

    const getStepStatus = (stepId) => {
        const stepIndex = steps.findIndex(s => s.id === stepId);
        const currentIndex = steps.findIndex(s => s.id === currentStep);
        
        if (stepIndex < currentIndex) {
            return 'completed'; // Past step
        } else if (stepIndex === currentIndex) {
            return 'current'; // Current step
        } else {
            return 'pending'; // Future step
        }
    };

    return (
        <div className="w-full rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-3 md:p-6 mb-4 md:mb-6">
            <div className="flex items-center justify-center md:justify-between w-full">
                {steps.map((step, index) => {
                    const status = getStepStatus(step.id);
                    const Icon = step.icon;
                    
                    return (
                        <div key={step.id} className="flex items-center flex-1">
                            {/* Step Circle - Mobile: smaller, centered, no text */}
                            <div className="flex flex-col items-center flex-1 w-full md:w-auto">
                                <div className={`relative flex items-center justify-center w-10 h-10 md:w-16 md:h-16 rounded-full border-2 transition-all ${
                                    status === 'completed'
                                        ? 'bg-green-100 border-green-500 shadow-lg'
                                        : status === 'current'
                                        ? 'bg-blue-100 border-blue-500 shadow-lg animate-pulse'
                                        : isStudent
                                        ? 'bg-gray-50 border-gray-300 opacity-50 blur-sm'
                                        : 'bg-gray-100 border-gray-300'
                                }`}>
                                    {status === 'completed' ? (
                                        <CheckCircle2 className="w-5 h-5 md:w-8 md:h-8 text-green-600" />
                                    ) : (
                                        <span className={`text-xl md:text-2xl ${isStudent && status === 'pending' ? 'blur-sm' : ''}`}>{step.emoji}</span>
                                    )}
                                </div>
                                {/* Text labels - Hidden on mobile (max-width: 768px), shown on desktop */}
                                <div className={`mt-2 md:mt-3 text-center hidden md:block ${isStudent && status === 'pending' ? 'opacity-50 blur-sm' : ''}`}>
                                    <p className={`text-sm font-bold text-slate-900 ${
                                        status === 'completed'
                                            ? 'text-green-700'
                                            : status === 'current'
                                            ? 'text-blue-700'
                                            : 'text-gray-600'
                                    }`}>
                                        {step.label}
                                    </p>
                                    {status === 'current' && !isStudent && (
                                        <p className="text-xs text-blue-600 mt-1">Current Step</p>
                                    )}
                                </div>
                            </div>
                            
                            {/* Connector Line - Hidden on mobile, shown on desktop */}
                            {index < steps.length - 1 && (
                                <div className={`hidden md:flex flex-1 h-0.5 mx-2 ${
                                    status === 'completed'
                                        ? 'bg-green-500'
                                        : 'bg-gray-300'
                                }`} />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
