/**
 * Student Show Page - Premium Profile Dashboard
 * 
 * Displays comprehensive student profile with finance widget, progress roadmap, and transaction history.
 * 
 * @package Resources\JS\Pages\Students
 */

import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import PaymentModal from '@/Components/PaymentModal';
import ProgressStepper from '@/Components/ProgressStepper';
import DeleteConfirmationModal from '@/Components/DeleteConfirmationModal';
import { GraduationCap, DollarSign, Calendar, CheckCircle2, Clock, XCircle, FileText, Edit, ArrowLeft, Download, Upload, Eye, EyeOff, Trash2, FolderOpen, BookOpen, Star, User, Award, Car, ClipboardList, Lock, Key, Archive } from 'lucide-react';

export default function Show({ student }) {
    const page = usePage();
    const user = page?.props?.auth?.user || null;
    const isAdmin = user?.is_super_admin || user?.is_branch_manager || false;
    
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [activeTab, setActiveTab] = useState('registration');
    const [nicCopyFile, setNicCopyFile] = useState(null);
    const [medicalReportFile, setMedicalReportFile] = useState(null);
    const [applicationFormFile, setApplicationFormFile] = useState(null);
    const [showCredentialsModal, setShowCredentialsModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleting, setDeleting] = useState(false);
    
    // Get plain password from props (for admin viewing)
    const plainPassword = page?.props?.plainPassword || null;
    const categoryTasks = page?.props?.categoryTasks || [];
    
    // Get flash messages for generated credentials
    useEffect(() => {
        const flash = page?.props?.flash || {};
        if (flash.generated_password) {
            setShowCredentialsModal(true);
        }
    }, [page?.props?.flash?.generated_password]);
    
    // Logbook form state
    const { data: logbookData, setData: setLogbookData, post: postLogbook, processing: logbookProcessing, errors: logbookErrors, reset: resetLogbook } = useForm({
        skills_covered: [],
        rating: 5,
        instructor_comments: '',
        date: new Date().toISOString().split('T')[0],
    });
    
    const { data, setData, patch, processing, errors } = useForm({
        medical_date: student.medical_date || '',
        written_exam_date: student.written_exam_date || '',
        trial_date: student.trial_date || '',
        exam_status: student.exam_status || 'Pending',
        exam_scheduled_date: student.exam_scheduled_date || '',
        license_pickup_date: student.license_pickup_date || '',
    });
    
    // Get best quiz score from props
    const bestQuizScore = page?.props?.bestQuizScore || null;

    /**
     * Format currency in LKR
     */
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-LK', {
            style: 'currency',
            currency: 'LKR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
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

    /**
     * Get progress steps for roadmap
     */
    const getProgressSteps = () => {
        const steps = [
            {
                id: 'registered',
                label: 'Registered',
                completed: true,
                date: student.admission_date,
                icon: CheckCircle2,
            },
            {
                id: 'medical',
                label: 'Medical Done',
                completed: !!student.medical_date,
                date: student.medical_date,
                icon: student.medical_date ? CheckCircle2 : Clock,
            },
            {
                id: 'written_exam',
                label: 'Written Exam',
                completed: !!student.written_exam_date,
                date: student.written_exam_date,
                icon: student.written_exam_date ? CheckCircle2 : Clock,
            },
            {
                id: 'trial',
                label: 'Trial',
                completed: !!student.trial_date,
                date: student.trial_date,
                icon: student.trial_date ? CheckCircle2 : Clock,
            },
            {
                id: 'license',
                label: 'License Issued',
                completed: student.exam_status === 'Passed',
                date: student.exam_status === 'Passed' ? student.trial_date : null,
                icon: student.exam_status === 'Passed' ? CheckCircle2 : Clock,
            },
        ];
        return steps;
    };

    /**
     * Handle exam tracking update
     */
    const handleExamUpdate = (e) => {
        e.preventDefault();
        patch(route('students.update', student.id), {
            preserveScroll: true,
        });
    };

    /**
     * Handle document delete
     */
    const handleDocumentDelete = (documentId) => {
        if (confirm('Are you sure you want to delete this document?')) {
            router.delete(route('documents.destroy', documentId), {
                preserveScroll: true,
            });
        }
    };

    /**
     * Format file size
     */
    const formatFileSize = (bytes) => {
        if (!bytes) return '-';
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    };

    /**
     * Get file icon based on extension
     */
    const getFileIcon = (fileName) => {
        const ext = fileName.split('.').pop()?.toLowerCase();
        if (ext === 'pdf') return FileText;
        if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return FileText;
        return FileText;
    };

    const progressSteps = getProgressSteps();

    /**
     * Handle logbook form submission
     */
    const handleLogbookSubmit = (e) => {
        e.preventDefault();
        postLogbook(route('logbooks.store', student.id), {
            preserveScroll: true,
            onSuccess: () => {
                resetLogbook();
            },
        });
    };

    /**
     * Toggle skill in logbook form
     */
    const toggleSkill = (skill) => {
        const currentSkills = logbookData.skills_covered || [];
        if (currentSkills.includes(skill)) {
            setLogbookData('skills_covered', currentSkills.filter(s => s !== skill));
        } else {
            setLogbookData('skills_covered', [...currentSkills, skill]);
        }
    };

    /**
     * Available skills for logbook
     */
    const availableSkills = [
        'Reversing',
        'Parking (Parallel)',
        'Parking (Perpendicular)',
        'Hill Start',
        'Three-Point Turn',
        'Lane Changing',
        'Traffic Signs Recognition',
        'Right of Way',
        'Emergency Stop',
        'U-Turn',
        'Roundabouts',
        'Highway Driving',
    ];

    /**
     * Render star rating
     */
    const renderStars = (rating, interactive = false, onRatingChange = null) => {
        return (
            <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type={interactive ? 'button' : 'button'}
                        onClick={() => interactive && onRatingChange && onRatingChange(star)}
                        disabled={!interactive}
                        className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}
                    >
                        <Star
                            className={`w-5 h-5 ${
                                star <= rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'fill-slate-200 text-slate-300'
                            }`}
                        />
                    </button>
                ))}
            </div>
        );
    };

    // 4-Step Progress Tabs
    const progressTabs = [
        { id: 'registration', name: 'Registration', emoji: '📌', icon: FileText },
        { id: 'written_exam', name: 'Written Exam', emoji: '📝', icon: ClipboardList },
        { id: 'trial', name: 'Trial', emoji: '🚗', icon: Car },
        { id: 'license_issued', name: 'License Issued', emoji: '✅', icon: Award },
    ];
    
    // Get current step from student or default to registration
    const currentStep = student?.current_step || 'registration';
    
    // Set initial tab to current step on mount if tab is invalid
    useEffect(() => {
        if (!activeTab || !progressTabs.find(t => t.id === activeTab)) {
            setActiveTab(currentStep);
        }
    }, [currentStep, activeTab]);
    
    // Check if a step is locked (can't access future steps)
    const isStepLocked = (stepId) => {
        const stepOrder = ['registration', 'written_exam', 'trial', 'license_issued'];
        const stepIndex = stepOrder.indexOf(stepId);
        const currentIndex = stepOrder.indexOf(currentStep);
        return stepIndex > currentIndex;
    };
    
    // Check if student can proceed to next step (for admin)
    const canProceedToStep = (nextStep) => {
        if (!isAdmin) return false;
        
        const stepOrder = ['registration', 'written_exam', 'trial', 'license_issued'];
        const currentIndex = stepOrder.indexOf(currentStep);
        const nextIndex = stepOrder.indexOf(nextStep);
        
        if (nextIndex !== currentIndex + 1) return false;
        
        // Step-specific requirements
        switch (currentStep) {
            case 'registration':
                return student.nic_verified && student.medical_verified;
            case 'written_exam':
                return student.exam_status === 'Passed';
            case 'trial':
                const totalTasks = student.tasks?.length || 0;
                const completedTasks = student.tasks?.filter(t => t.is_completed).length || 0;
                return totalTasks > 0 && totalTasks === completedTasks;
            default:
                return false;
        }
    };
    
    // Handle step progression (Admin only)
    const handleStepProgression = (nextStep) => {
        if (!isAdmin) return;
        
        if (!canProceedToStep(nextStep)) {
            alert('Cannot proceed to this step. Please complete the previous step requirements.');
            return;
        }
        
        if (confirm(`Move student to "${nextStep}" step?`)) {
            router.patch(route('students.update', student.id), {
                current_step: nextStep,
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    setActiveTab(nextStep);
                },
            });
        }
    };
    
    // Handle document upload
    const handleDocumentUpload = (type, file) => {
        if (!file) return;
        
        const formData = new FormData();
        const fieldName = type === 'nic' ? 'nic_copy' : type === 'medical' ? 'medical_report' : 'application_form';
        formData.append(fieldName, file);
        
        // Route now accepts POST for file uploads
        router.post(route('students.update', student.id), formData, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                if (type === 'nic') setNicCopyFile(null);
                else if (type === 'medical') setMedicalReportFile(null);
                else setApplicationFormFile(null);
            },
        });
    };
    
    // Handle document verification
    const handleDocumentVerification = (type, verified) => {
        const fieldMap = {
            'nic': 'nic_verified',
            'medical': 'medical_verified',
            'application': 'application_verified',
        };
        router.patch(route('students.update', student.id), {
            [fieldMap[type]]: verified,
        }, {
            preserveScroll: true,
        });
    };
    
    // Handle task creation
    // Get category tasks and map them to student tasks for display
    const getDisplayTasks = () => {
        if (categoryTasks && categoryTasks.length > 0) {
            // Use category tasks and check if student has completed them
            return categoryTasks.map(categoryTask => {
                const studentTask = student.tasks?.find(st => st.task_name === categoryTask.task_name);
                return {
                    id: studentTask?.id || `category_${categoryTask.id}`,
                    task_name: categoryTask.task_name,
                    description: categoryTask.description,
                    is_completed: studentTask?.is_completed || false,
                    completed_by: studentTask?.completed_by,
                    completed_at: studentTask?.completed_at,
                    instructor_notes: studentTask?.instructor_notes,
                    is_category_task: true,
                    category_task_id: categoryTask.id,
                };
            });
        }
        // Fallback to student tasks if no category tasks
        return student.tasks || [];
    };

    const displayTasks = getDisplayTasks();

    // Handle task completion toggle
    const handleTaskToggle = (task, completed) => {
        // If it's a category task without a student task record, create one
        if (task.is_category_task && !task.id?.toString().startsWith('category_')) {
            // This is already a student task, update it
            router.patch(route('student-tasks.update', task.id), {
                is_completed: completed,
            }, {
                preserveScroll: true,
            });
        } else if (task.is_category_task) {
            // Create a new student task from category task
            router.post(route('student-tasks.store', student.id), {
                task_name: task.task_name,
                description: task.description,
                is_completed: completed,
            }, {
                preserveScroll: true,
            });
        } else {
            // Update existing student task
            router.patch(route('student-tasks.update', task.id), {
                is_completed: completed,
            }, {
                preserveScroll: true,
            });
        }
    };

    
    // Handle credential generation
    const handleGenerateCredentials = () => {
        router.patch(route('students.update', student.id), {
            generate_credentials: true,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setShowCredentials(true);
            },
        });
    };
    
    // Handle license pick-up
    const handleLicensePickup = () => {
        router.patch(route('students.update', student.id), {
            license_picked_up: true,
        }, {
            preserveScroll: true,
        });
    };
    
    // Handle archiving
    const handleArchive = () => {
        if (confirm('Archive this student? They will be moved to the archive and removed from active list.')) {
            router.patch(route('students.update', student.id), {
                is_archived: true,
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    router.visit(route('students.index'));
                },
            });
        }
    };
    
    // Calculate countdown days
    const getCountdownDays = (date) => {
        if (!date) return null;
        const target = new Date(date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        target.setHours(0, 0, 0, 0);
        const diff = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
        return diff;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link
                            href={route('students.index')}
                            className="inline-flex items-center space-x-2 px-4 py-2 bg-white/60 hover:bg-white/70 text-slate-900 rounded-lg font-medium transition-all duration-200 border border-white/40"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back to Students</span>
                        </Link>
                        <h2 className="text-xl font-semibold leading-tight text-slate-900">
                            Student Profile
                        </h2>
                    </div>
                    {/* Hide Edit/Payment buttons for instructors */}
                    {!user?.is_instructor && (
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setShowPaymentModal(true)}
                                className="inline-flex items-center px-3 py-1.5 md:px-4 md:py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                <DollarSign className="w-4 h-4 mr-1 md:mr-2" />
                                <span className="hidden sm:inline">Record Payment</span>
                                <span className="sm:hidden">Payment</span>
                            </button>
                            <a
                                href={route('reports.student-profile', student.id)}
                                onClick={(e) => {
                                    e.preventDefault();
                                    window.location.href = route('reports.student-profile', student.id);
                                }}
                                className="inline-flex items-center px-3 py-1.5 md:px-4 md:py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                <Download className="w-4 h-4 mr-1 md:mr-2" />
                                <span className="hidden sm:inline">Download PDF</span>
                                <span className="sm:hidden">PDF</span>
                            </a>
                            <Link
                                href={route('students.edit', student.id)}
                                className="inline-flex items-center px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                            >
                                <Edit className="w-4 h-4 mr-1 md:mr-2" />
                                <span className="hidden sm:inline">Edit Profile</span>
                                <span className="sm:hidden">Edit</span>
                            </Link>
                            {/* Delete button - only for super_admin or branch_manager */}
                            {(user?.is_super_admin || user?.is_branch_manager) && (
                                <button
                                    onClick={() => setShowDeleteModal(true)}
                                    className="inline-flex items-center px-3 py-1.5 md:px-4 md:py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm md:text-base font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                                >
                                    <Trash2 className="w-4 h-4 mr-1 md:mr-2" />
                                    <span className="hidden sm:inline">Delete Student</span>
                                    <span className="sm:hidden">Delete</span>
                                </button>
                            )}
                        </div>
                    )}
                </div>
            }
        >
            <Head title={`Student: ${student.full_name}`} />

            <div className="space-y-6">
                {/* Header Card - Student Info */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                    <div className="p-4 md:p-8">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-6">
                                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                                    <GraduationCap className="w-10 h-10 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-slate-900 mb-2">
                                        {student.full_name}
                                    </h1>
                                    <div className="space-y-2">
                                        <div className="flex items-center space-x-2 text-slate-700">
                                            <FileText className="w-4 h-4" />
                                            <span>NIC: {student.nic || 'Not provided'}</span>
                                        </div>
                                        <div className="flex items-center space-x-2 text-slate-700">
                                            <Calendar className="w-4 h-4" />
                                            <span>Registered: {formatDate(student.admission_date)}</span>
                                        </div>
                                        {student.branch && (
                                            <div className="flex items-center space-x-2 text-slate-700">
                                                <span>Branch: {student.branch.name}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="text-right space-y-2">
                                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                                    student.status === 'active' ? 'bg-green-100 text-green-800 border border-green-300' :
                                    student.status === 'completed' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                                    student.status === 'suspended' ? 'bg-red-100 text-red-800 border border-red-300' :
                                    'bg-gray-100 text-gray-800 border border-gray-300'
                                }`}>
                                    {student.status}
                                </span>
                                {isAdmin && student.username && (
                                    <button
                                        onClick={() => setShowCredentialsModal(true)}
                                        className="inline-flex items-center space-x-1 md:space-x-2 px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all shadow-lg hover:shadow-xl"
                                    >
                                        <Key className="w-4 h-4" />
                                        <span className="hidden sm:inline">View Credentials</span>
                                        <span className="sm:hidden">Credentials</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Progress Stepper */}
                <ProgressStepper currentStep={currentStep} isStudent={!isAdmin} />

                {/* Progress Tabs */}
                <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg overflow-hidden">
                    <div className="border-b border-slate-200">
                        <nav className="flex flex-wrap space-x-2 md:space-x-8 px-4 md:px-6" aria-label="Progress Tabs">
                            {progressTabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                const stepIndex = progressTabs.findIndex(t => t.id === tab.id);
                                const currentIndex = progressTabs.findIndex(t => t.id === currentStep);
                                const isCompleted = stepIndex < currentIndex;
                                const isCurrent = stepIndex === currentIndex;
                                const isLocked = isStepLocked(tab.id);
                                
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => !isLocked && setActiveTab(tab.id)}
                                        disabled={isLocked}
                                        className={`
                                            flex items-center space-x-2 py-4 px-1 border-b-2 font-bold text-sm transition-all
                                            ${isLocked
                                                ? 'border-transparent text-slate-400 cursor-not-allowed opacity-50 blur-sm'
                                                : isActive
                                                ? 'border-indigo-500 text-slate-900'
                                                : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                                            }
                                        `}
                                        title={isLocked ? 'This step is locked. Complete previous steps first.' : ''}
                                    >
                                        <span className="text-lg">{tab.emoji}</span>
                                        <span>{tab.name}</span>
                                        {isLocked && (
                                            <Lock className="w-4 h-4" />
                                        )}
                                        {isCompleted && !isLocked && (
                                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                                        )}
                                        {isCurrent && !isLocked && (
                                            <Clock className="w-4 h-4 text-blue-600" />
                                        )}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                {/* Tab Content - Registration Step */}
                {activeTab === 'registration' && (
                    <div className="space-y-4 md:space-y-6">
                        {/* Credential Generation (Admin only) */}
                        {isAdmin && !student.username && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-4">🔑 Generate Student Login Credentials</h3>
                                <p className="text-sm font-medium text-slate-700 mb-4">
                                    Generate a unique username and password for this student to access their dashboard.
                                </p>
                                <button
                                    onClick={handleGenerateCredentials}
                                    className="inline-flex items-center space-x-1 md:space-x-2 px-4 py-2 md:px-6 md:py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-lg hover:shadow-xl"
                                >
                                    <Key className="w-4 h-4 md:w-5 md:h-5" />
                                    <span>Generate Credentials</span>
                                </button>
                            </div>
                        )}
                        
                        {/* Registration Information */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">📌 Registration Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">NIC Number</label>
                                    <p className="text-lg font-bold text-slate-900">{student.nic || 'Not provided'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">Registration Date</label>
                                    <p className="text-lg font-bold text-slate-900">{formatDate(student.admission_date)}</p>
                                </div>
                            </div>
                            
                            {/* NIC Copy Upload & Verification */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <h4 className="text-lg font-bold text-slate-900 mb-4">📄 NIC Copy</h4>
                                {student.nic_copy_path ? (
                                    <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                                            <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-slate-900">NIC Copy Uploaded</p>
                                                <p className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none" title={student.nic_copy_path}>{student.nic_copy_path}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <a
                                                href={`/storage/${student.nic_copy_path}`}
                                                target="_blank"
                                                className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                title="View"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </a>
                                            {isAdmin && (
                                                <>
                                                    <button
                                                        onClick={() => handleDocumentVerification('nic', !student.nic_verified)}
                                                        className={`p-2 rounded-lg transition-all ${
                                                            student.nic_verified
                                                                ? 'bg-green-100 hover:bg-green-200 text-green-700'
                                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                        }`}
                                                        title={student.nic_verified ? 'Unverify' : 'Verify'}
                                                    >
                                                        {student.nic_verified ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                                    </button>
                                                    <button
                                                        onClick={() => router.delete(route('students.update', student.id), {
                                                            data: { delete_nic_copy: true },
                                                            preserveScroll: true,
                                                        })}
                                                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white/30 backdrop-blur-sm hover:border-indigo-500 transition-colors cursor-pointer">
                                            <div className="text-center">
                                                <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                <span className="text-sm font-bold text-slate-700">Click to upload NIC Copy</span>
                                            </div>
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(e) => {
                                                    setNicCopyFile(e.target.files[0]);
                                                    if (e.target.files[0]) {
                                                        handleDocumentUpload('nic', e.target.files[0]);
                                                    }
                                                }}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                )}
                                {student.nic_verified && (
                                    <p className="mt-2 text-sm font-bold text-green-700 flex items-center">
                                        <CheckCircle2 className="w-4 h-4 mr-1" />
                                        Verified by Admin
                                    </p>
                                )}
                            </div>
                            
                            {/* Medical Report Upload & Verification */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <h4 className="text-lg font-bold text-slate-900 mb-4">🏥 Medical Report</h4>
                                {student.medical_report_path ? (
                                    <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                                            <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-slate-900">Medical Report Uploaded</p>
                                                <p className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none" title={student.medical_report_path}>{student.medical_report_path}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <a
                                                href={`/storage/${student.medical_report_path}`}
                                                target="_blank"
                                                className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                title="View"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </a>
                                            {isAdmin && (
                                                <>
                                                    <button
                                                        onClick={() => handleDocumentVerification('medical', !student.medical_verified)}
                                                        className={`p-2 rounded-lg transition-all ${
                                                            student.medical_verified
                                                                ? 'bg-green-100 hover:bg-green-200 text-green-700'
                                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                        }`}
                                                        title={student.medical_verified ? 'Unverify' : 'Verify'}
                                                    >
                                                        {student.medical_verified ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                                    </button>
                                                    <button
                                                        onClick={() => router.delete(route('students.update', student.id), {
                                                            data: { delete_medical_report: true },
                                                            preserveScroll: true,
                                                        })}
                                                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white/30 backdrop-blur-sm hover:border-indigo-500 transition-colors cursor-pointer">
                                            <div className="text-center">
                                                <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                <span className="text-sm font-bold text-slate-700">Click to upload Medical Report</span>
                                            </div>
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(e) => {
                                                    setMedicalReportFile(e.target.files[0]);
                                                    if (e.target.files[0]) {
                                                        handleDocumentUpload('medical', e.target.files[0]);
                                                    }
                                                }}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                )}
                                {student.medical_verified && (
                                    <p className="mt-2 text-sm font-bold text-green-700 flex items-center">
                                        <CheckCircle2 className="w-4 h-4 mr-1" />
                                        Verified by Admin
                                    </p>
                                )}
                            </div>
                            
                            {/* Application Form Upload & Verification */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <h4 className="text-lg font-bold text-slate-900 mb-4">📋 Application Form</h4>
                                {student.application_form_path ? (
                                    <div className="flex items-center justify-between p-4 bg-white/50 border border-slate-300 rounded-lg">
                                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                                            <FileText className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-slate-900">Application Form Uploaded</p>
                                                <p className="text-xs text-slate-600 truncate max-w-[200px] md:max-w-none" title={student.application_form_path}>{student.application_form_path}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <a
                                                href={`/storage/${student.application_form_path}`}
                                                target="_blank"
                                                className="p-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition-all"
                                                title="View"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </a>
                                            {isAdmin && (
                                                <>
                                                    <button
                                                        onClick={() => handleDocumentVerification('application', !student.application_verified)}
                                                        className={`p-2 rounded-lg transition-all ${
                                                            student.application_verified
                                                                ? 'bg-green-100 hover:bg-green-200 text-green-700'
                                                                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                        }`}
                                                        title={student.application_verified ? 'Unverify' : 'Verify'}
                                                    >
                                                        {student.application_verified ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                                                    </button>
                                                    <button
                                                        onClick={() => router.delete(route('students.update', student.id), {
                                                            data: { delete_application_form: true },
                                                            preserveScroll: true,
                                                        })}
                                                        className="p-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-400 rounded-lg bg-white/30 backdrop-blur-sm hover:border-indigo-500 transition-colors cursor-pointer">
                                            <div className="text-center">
                                                <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                                                <span className="text-sm font-bold text-slate-700">Click to upload Application Form</span>
                                            </div>
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                onChange={(e) => {
                                                    setApplicationFormFile(e.target.files[0]);
                                                    if (e.target.files[0]) {
                                                        handleDocumentUpload('application', e.target.files[0]);
                                                    }
                                                }}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                )}
                                {student.application_verified && (
                                    <p className="mt-2 text-sm font-bold text-green-700 flex items-center">
                                        <CheckCircle2 className="w-4 h-4 mr-1" />
                                        Verified by Admin
                                    </p>
                                )}
                            </div>
                            
                            {/* Status Summary */}
                            <div className="mt-6 pt-6 border-t border-slate-300">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">NIC Status</label>
                                        <div className="flex items-center space-x-2">
                                            {student.nic_verified ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">Medical Status</label>
                                        <div className="flex items-center space-x-2">
                                            {student.medical_verified ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-900 mb-2">Application Status</label>
                                        <div className="flex items-center space-x-2">
                                            {student.application_verified ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Verified
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Admin Action Button */}
                            {isAdmin && currentStep === 'registration' && (
                                <div className="mt-6 pt-6 border-t border-slate-300">
                                    <p className="text-sm font-bold text-slate-700 mb-4">
                                        {student.nic_verified && student.medical_verified && student.application_verified
                                            ? "✅ All documents verified. Student is ready to proceed to Written Exam."
                                            : "⚠️ Please verify all three documents (NIC Copy, Medical Report, Application Form) before moving to next step."}
                                    </p>
                                    <button
                                        onClick={() => handleStepProgression('written_exam')}
                                        disabled={!student.nic_verified || !student.medical_verified || !student.application_verified}
                                        className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <CheckCircle2 className="w-5 h-5" />
                                        <span>Mark as Ready for Written Exam</span>
                                    </button>
                                </div>
                            )}
                            
                            {/* Student Encouragement Message */}
                            {!isAdmin && currentStep === 'registration' && (
                                <div className="mt-6 pt-6 border-t border-slate-300">
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <p className="text-slate-900 font-bold">
                                            🚀 You're doing great! Next step: Written Exam
                                        </p>
                                        <p className="text-sm font-medium text-slate-700 mt-1">
                                            Upload your documents and wait for admin verification to proceed.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Tab Content - Written Exam Step */}
                {activeTab === 'written_exam' && (
                    <div className="space-y-6">
                        {/* Exam Information - Moved to Top */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">📅 Exam Information</h3>
                            
                            {/* Exam Date Countdown */}
                            <div className="mb-6 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-lg">
                                {student.exam_scheduled_date ? (
                                    <>
                                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                                            <div>
                                                <label className="block text-sm font-bold text-slate-900 mb-2">📅 Exam Scheduled Date</label>
                                                <p className="text-2xl font-bold text-indigo-700">{formatDate(student.exam_scheduled_date)}</p>
                                            </div>
                                            <div className="text-left md:text-right">
                                                <label className="block text-sm font-bold text-slate-900 mb-2">⏰ Countdown</label>
                                                {(() => {
                                                    const days = getCountdownDays(student.exam_scheduled_date);
                                                    if (days === null) return <p className="text-lg font-bold text-slate-700">N/A</p>;
                                                    if (days < 0) return <p className="text-lg font-bold text-red-600">Past Due</p>;
                                                    if (days === 0) return <p className="text-lg font-bold text-orange-600 animate-pulse">Today!</p>;
                                                    return <p className="text-2xl font-bold text-indigo-700">{days} {days === 1 ? 'Day' : 'Days'}</p>;
                                                })()}
                                            </div>
                                        </div>
                                        {isAdmin && student.exam_status !== 'Passed' && (
                                            <div className="pt-4 border-t border-indigo-200">
                                                <label className="block text-sm font-bold text-slate-900 mb-2">Edit Exam Date</label>
                                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                                    <input
                                                        type="date"
                                                        value={data.exam_scheduled_date}
                                                        onChange={(e) => setData('exam_scheduled_date', e.target.value)}
                                                        className="w-full sm:w-auto px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                                    />
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            patch(route('students.update', student.id), {
                                                                preserveScroll: true,
                                                            });
                                                        }}
                                                        className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all"
                                                    >
                                                        Update Date
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                        {isAdmin && student.exam_status === 'Passed' && (
                                            <div className="pt-4 border-t border-indigo-200">
                                                <p className="text-sm font-bold text-green-700">✅ Exam passed. Date and status are locked.</p>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div>
                                        {isAdmin ? (
                                            <div>
                                                <label className="block text-sm font-bold text-slate-900 mb-2">📅 Set Exam Scheduled Date</label>
                                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                                    <input
                                                        type="date"
                                                        value={data.exam_scheduled_date || ''}
                                                        onChange={(e) => setData('exam_scheduled_date', e.target.value)}
                                                        className="w-full sm:w-auto px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                                    />
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            if (data.exam_scheduled_date) {
                                                                patch(route('students.update', student.id), {
                                                                    preserveScroll: true,
                                                                });
                                                            }
                                                        }}
                                                        disabled={!data.exam_scheduled_date}
                                                        className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        Save Exam Date
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <label className="block text-sm font-bold text-slate-900 mb-2">📅 Exam Scheduled Date</label>
                                                <p className="text-lg font-bold text-slate-700">Not scheduled yet</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            
                            {/* Exam Status & Admin Controls */}
                            <div className="mb-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">Exam Status</label>
                                    {isAdmin ? (
                                        <div className="space-y-3">
                                            {student.exam_status === 'Passed' ? (
                                                <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                                                    <p className="text-sm font-bold text-green-700">✅ Exam Passed - Status is locked</p>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col sm:flex-row gap-2">
                                                    <button
                                                        onClick={() => {
                                                            router.patch(route('students.update', student.id), {
                                                                exam_status: 'Passed',
                                                            }, {
                                                                preserveScroll: true,
                                                            });
                                                        }}
                                                        className={`flex-1 px-4 py-2 rounded-lg font-bold transition-all ${
                                                            student.exam_status === 'Passed'
                                                                ? 'bg-green-600 text-white shadow-lg'
                                                                : 'bg-green-100 hover:bg-green-200 text-green-800 border-2 border-green-300'
                                                        }`}
                                                    >
                                                        ✅ Pass
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            router.patch(route('students.update', student.id), {
                                                                exam_status: 'Failed',
                                                            }, {
                                                                preserveScroll: true,
                                                            });
                                                        }}
                                                        className={`flex-1 px-4 py-2 rounded-lg font-bold transition-all ${
                                                            student.exam_status === 'Failed'
                                                                ? 'bg-red-600 text-white shadow-lg'
                                                                : 'bg-red-100 hover:bg-red-200 text-red-800 border-2 border-red-300'
                                                        }`}
                                                    >
                                                        ❌ Fail
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="flex items-center space-x-2">
                                                {student.exam_status === 'Passed' ? (
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                        <CheckCircle2 className="w-4 h-4 mr-1" />
                                                        Passed ✅
                                                    </span>
                                                ) : student.exam_status === 'Failed' ? (
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-800 border border-red-300">
                                                        <XCircle className="w-4 h-4 mr-1" />
                                                        Failed ❌
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                        <Clock className="w-4 h-4 mr-1" />
                                                        Pending ⏳
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                
                                {/* Exam Attempt History */}
                                {student.exam_attempts && student.exam_attempts.length > 0 && (
                                    <div className="mt-6 pt-6 border-t border-slate-300">
                                        <h4 className="text-lg font-bold text-slate-900 mb-4">📋 Exam Attempt History</h4>
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-slate-200">
                                                <thead className="bg-slate-200/50 backdrop-blur-sm">
                                                    <tr>
                                                        <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Attempt</th>
                                                        <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Exam Date</th>
                                                        <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white/40 divide-y divide-slate-200">
                                                    {student.exam_attempts.map((attempt) => (
                                                        <tr key={attempt.id} className="hover:bg-white/60 transition-colors">
                                                            <td className="px-6 py-4 text-sm font-bold text-slate-900">
                                                                {attempt.attempt_number === 1 ? '1st' : attempt.attempt_number === 2 ? '2nd' : attempt.attempt_number === 3 ? '3rd' : `${attempt.attempt_number}th`} Attempt
                                                            </td>
                                                            <td className="px-6 py-4 text-sm font-bold text-slate-900">
                                                                {formatDate(attempt.exam_date)}
                                                            </td>
                                                            <td className="px-6 py-4">
                                                                {attempt.status === 'Passed' ? (
                                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                                        <CheckCircle2 className="w-4 h-4 mr-1" />
                                                                        Passed ✅
                                                                    </span>
                                                                ) : (
                                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-800 border border-red-300">
                                                                        <XCircle className="w-4 h-4 mr-1" />
                                                                        Failed ❌
                                                                    </span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                            
                            {/* Best Quiz Score */}
                            <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg">
                                <label className="block text-sm font-bold text-slate-900 mb-2">🏆 Best Quiz Score</label>
                                <div className="flex items-center justify-between">
                                    <p className="text-3xl font-bold text-green-700">
                                        {bestQuizScore !== null ? `${bestQuizScore.toFixed(1)}%` : 'N/A'}
                                    </p>
                                    {bestQuizScore !== null && (
                                        <span className={`text-lg font-bold ${
                                            bestQuizScore >= 70 ? 'text-green-700' :
                                            bestQuizScore >= 50 ? 'text-yellow-700' :
                                            'text-red-700'
                                        }`}>
                                            {bestQuizScore >= 70 ? 'Excellent' :
                                             bestQuizScore >= 50 ? 'Pass' : 'Fail'}
                                        </span>
                                    )}
                                </div>
                            </div>
                            
                            {/* Admin Actions */}
                            {isAdmin && currentStep === 'written_exam' && (
                                <div className="mt-6 pt-6 border-t border-slate-300 space-y-4">
                                    {student.exam_status === 'Failed' && (
                                        <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                                            <p className="text-sm font-bold text-slate-900 mb-2">
                                                ⚠️ Student failed the {student.exam_attempt_number === 1 ? '1st' : student.exam_attempt_number === 2 ? '2nd' : student.exam_attempt_number === 3 ? '3rd' : `${student.exam_attempt_number}th`} attempt. Set a new exam date for retake.
                                            </p>
                                            {!student.exam_scheduled_date && (
                                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 mt-2">
                                                    <input
                                                        type="date"
                                                        value={data.exam_scheduled_date || ''}
                                                        onChange={(e) => setData('exam_scheduled_date', e.target.value)}
                                                        className="w-full sm:w-auto px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                                    />
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            if (data.exam_scheduled_date) {
                                                                patch(route('students.update', student.id), {
                                                                    preserveScroll: true,
                                                                });
                                                            }
                                                        }}
                                                        disabled={!data.exam_scheduled_date}
                                                        className="w-full sm:w-auto px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        Set New Exam Date
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <button
                                        onClick={() => handleStepProgression('trial')}
                                        disabled={student.exam_status !== 'Passed'}
                                        className="w-full sm:w-auto inline-flex items-center justify-center space-x-1 md:space-x-2 px-4 py-2 md:px-6 md:py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <CheckCircle2 className="w-5 h-5" />
                                        <span>Proceed to Trial</span>
                                    </button>
                                </div>
                            )}
                            
                            {/* Student Encouragement Message */}
                            {!isAdmin && currentStep === 'written_exam' && (
                                <div className="mt-6 pt-6 border-t border-slate-300">
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <p className="text-slate-900 font-bold">
                                            🚀 You're doing great! Next step: Trial
                                        </p>
                                        <p className="text-sm font-medium text-slate-700 mt-1">
                                            {student.exam_status === 'Passed' 
                                                ? 'Congratulations! You passed the written exam. Proceed to practical training.'
                                                : student.exam_status === 'Failed'
                                                ? 'You can retake the exam. Study hard and try again!'
                                                : 'Complete your written exam to proceed to practical training.'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Quiz Results - Moved Below Exam Information */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">📝 Quiz Results (MCQ Scores)</h3>
                            {student.quizResults && student.quizResults.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200">
                                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                                            <tr>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Quiz Paper</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Score</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Correct Answers</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Date Completed</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-right text-xs font-bold text-slate-900 uppercase">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white/40 divide-y divide-slate-200">
                                            {student.quizResults.map((result) => (
                                                <tr key={result.id} className="hover:bg-white/60 transition-colors">
                                                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                                                        {result.quiz?.title || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex px-3 py-1 rounded-full text-sm font-bold ${
                                                            result.score >= 70
                                                                ? 'bg-green-100 text-green-800 border border-green-300'
                                                                : result.score >= 50
                                                                ? 'bg-yellow-100 text-yellow-800 border border-yellow-300'
                                                                : 'bg-red-100 text-red-800 border border-red-300'
                                                        }`}>
                                                            {result.score}%
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-slate-900">
                                                        {result.correct_answers} / {result.total_questions}
                                                    </td>
                                                    <td className="px-3 py-2 md:px-6 md:py-4 text-xs md:text-sm text-slate-700">
                                                        {formatDate(result.completed_at)}
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Link
                                                            href={route('quiz.result', result.id)}
                                                            className="inline-flex items-center px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium transition-all"
                                                        >
                                                            <Eye className="w-3 h-3 mr-1" />
                                                            View Details
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <ClipboardList className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                    <p className="text-slate-700 font-medium">No quiz results yet.</p>
                                    <p className="text-sm text-slate-600 mt-1">Complete quizzes to see your results here.</p>
                                </div>
                            )}
                        </div>

                    </div>
                )}

                {/* Tab Content - Trial Step */}
                {activeTab === 'trial' && (
                    <div className="space-y-6">
                        {/* Practical Training Tasks - Moved to Top */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold text-slate-900">✅ Practical Training Tasks</h3>
                            </div>
                            
                            {/* Tasks List - Using Category Tasks */}
                            {displayTasks && displayTasks.length > 0 ? (
                                <div className="space-y-3">
                                    {displayTasks.map((task) => {
                                        const isInstructor = user?.is_instructor || false;
                                        const canToggle = isAdmin || isInstructor;
                                        
                                        // Check if task was completed by admin (instructors cannot override)
                                        const completedByAdmin = task.is_completed && task.completed_by && (
                                            task.completed_by?.is_super_admin || task.completed_by?.is_branch_manager
                                        );
                                        const canToggleForInstructor = !isInstructor || !completedByAdmin;
                                        const showToggleButton = canToggle && (isAdmin || canToggleForInstructor);
                                        
                                        return (
                                            <div
                                                key={task.id}
                                                className={`p-3 md:p-4 rounded-lg border-2 transition-all ${
                                                    task.is_completed
                                                        ? 'bg-green-50 border-green-500'
                                                        : 'bg-white/50 border-slate-300'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-start space-x-3 flex-1 min-w-0">
                                                        <div className={`mt-1 flex-shrink-0 ${task.is_completed ? 'text-green-600' : 'text-slate-400'}`}>
                                                            {task.is_completed ? (
                                                                <CheckCircle2 className="w-6 h-6 md:w-7 md:h-7" />
                                                            ) : (
                                                                <Clock className="w-6 h-6 md:w-7 md:h-7" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <h4 className={`text-base md:text-lg font-bold ${
                                                                task.is_completed ? 'text-green-900' : 'text-slate-900'
                                                            }`}>
                                                                {task.task_name}
                                                            </h4>
                                                            {task.description && (
                                                                <p className="text-xs md:text-sm font-medium text-slate-700 mt-1">{task.description}</p>
                                                            )}
                                                            {task.is_completed && task.completed_by && (
                                                                <div className="mt-2 flex items-center space-x-2">
                                                                    <p className="text-xs font-bold text-slate-900 bg-green-100 px-2 py-1 rounded">
                                                                        ✅ Done
                                                                    </p>
                                                                    <p className="text-xs font-semibold text-slate-700">
                                                                        Completed by: <span className="text-slate-900 font-bold">
                                                                            {task.completed_by?.is_super_admin || task.completed_by?.is_branch_manager 
                                                                                ? `Admin ${task.completed_by?.name || 'User'}` 
                                                                                : `Instructor ${task.completed_by?.name || 'User'}`}
                                                                        </span>
                                                                    </p>
                                                                    <p className="text-xs font-semibold text-slate-600">
                                                                        on {formatDate(task.completed_at)}
                                                                    </p>
                                                                </div>
                                                            )}
                                                            {task.instructor_notes && (
                                                                <p className="text-xs md:text-sm text-slate-700 mt-2 italic whitespace-pre-wrap">"{task.instructor_notes}"</p>
                                                            )}
                                                            {completedByAdmin && isInstructor && (
                                                                <p className="text-xs font-semibold text-orange-600 mt-1 bg-orange-50 px-2 py-1 rounded inline-block border border-orange-200">
                                                                    🔒 Locked - Completed by Administrator
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                                                        {showToggleButton ? (
                                                            <button
                                                                onClick={() => handleTaskToggle(task, !task.is_completed)}
                                                                className={`p-2 md:p-3 rounded-lg transition-all ${
                                                                    task.is_completed
                                                                        ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'
                                                                        : 'bg-green-100 hover:bg-green-200 text-green-700'
                                                                }`}
                                                                title={task.is_completed ? 'Mark as Pending' : 'Mark as Done'}
                                                            >
                                                                {task.is_completed ? <Clock className="w-5 h-5 md:w-6 md:h-6" /> : <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6" />}
                                                            </button>
                                                        ) : completedByAdmin && isInstructor && (
                                                            <div className="p-2 md:p-3 rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed" title="Cannot modify - Task completed by Administrator">
                                                                <Lock className="w-5 h-5 md:w-6 md:h-6" />
                                                            </div>
                                                        )}
                                                        {/* Only show delete for non-category tasks (legacy tasks) */}
                                                        {isAdmin && (user?.is_super_admin || user?.is_branch_manager) && !task.is_category_task && (
                                                            <button
                                                                onClick={() => {
                                                                    if (confirm('Delete this task?')) {
                                                                        router.delete(route('student-tasks.destroy', task.id), {
                                                                            preserveScroll: true,
                                                                        });
                                                                    }
                                                                }}
                                                                className="p-2 md:p-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition-all"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center py-8 md:py-12">
                                    <ClipboardList className="w-12 h-12 md:w-16 md:h-16 text-slate-400 mx-auto mb-4" />
                                    <p className="text-sm md:text-base font-bold text-slate-900">No tasks assigned yet.</p>
                                    {isAdmin && (user?.is_super_admin || user?.is_branch_manager) && (
                                        <p className="text-xs md:text-sm text-slate-600 mt-1">Tasks are defined in License Categories.</p>
                                    )}
                                </div>
                            )}
                            
                            {/* Task Progress Summary */}
                            {displayTasks && displayTasks.length > 0 && (
                                <div className="mt-6 pt-6 border-t border-slate-300">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-bold text-slate-900">Progress</span>
                                        <span className="text-base md:text-lg font-bold text-slate-900">
                                            {displayTasks.filter(t => t.is_completed).length} / {displayTasks.length} Completed
                                        </span>
                                    </div>
                                    <div className="mt-2 w-full bg-slate-200 rounded-full h-2 md:h-3">
                                        <div
                                            className="bg-green-600 h-2 md:h-3 rounded-full transition-all duration-500"
                                            style={{ width: `${(displayTasks.filter(t => t.is_completed).length / displayTasks.length) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Gated Progression Notice and Button */}
                        {isAdmin && currentStep === 'trial' && (
                            <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                                {(() => {
                                    const totalTasks = displayTasks?.length || 0;
                                    const completedTasks = displayTasks?.filter(t => t.is_completed).length || 0;
                                    const allTasksCompleted = totalTasks > 0 && completedTasks === totalTasks;
                                    
                                    return (
                                        <>
                                            {!allTasksCompleted && (
                                                <div className="mb-4 p-3 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                                                    <p className="text-sm font-bold text-yellow-800">
                                                        ⚠️ You must complete all practical tasks before passing this stage.
                                                    </p>
                                                    {totalTasks > 0 && (
                                                        <p className="text-xs md:text-sm font-bold text-slate-900 mt-2">
                                                            {totalTasks - completedTasks} task(s) remaining.
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                            <button
                                                onClick={() => handleStepProgression('license_issued')}
                                                disabled={!allTasksCompleted}
                                                className={`w-full inline-flex items-center justify-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold transition-all duration-200 shadow-lg hover:shadow-xl ${
                                                    allTasksCompleted 
                                                        ? 'hover:bg-indigo-700' 
                                                        : 'opacity-50 cursor-not-allowed'
                                                }`}
                                            >
                                                <CheckCircle2 className="w-5 h-5" />
                                                <span>Pass Trial & Proceed to License</span>
                                            </button>
                                        </>
                                    );
                                })()}
                            </div>
                        )}
                        
                        {/* Trial Date & Admin Controls */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">🚗 Trial Information</h3>
                            
                            {/* Trial Date Countdown */}
                            {student.trial_date && (
                                <div className="mb-6 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-900 mb-2">📅 Trial Date</label>
                                            <p className="text-2xl font-bold text-indigo-700">{formatDate(student.trial_date)}</p>
                                        </div>
                                        <div className="text-right">
                                            <label className="block text-sm font-bold text-slate-900 mb-2">⏰ Countdown</label>
                                            {(() => {
                                                const days = getCountdownDays(student.trial_date);
                                                if (days === null) return <p className="text-lg font-bold text-slate-700">N/A</p>;
                                                if (days < 0) return <p className="text-lg font-bold text-green-700">Completed!</p>;
                                                if (days === 0) return <p className="text-lg font-bold text-orange-600 animate-pulse">Today!</p>;
                                                return <p className="text-2xl font-bold text-indigo-700">{days} {days === 1 ? 'Day' : 'Days'}</p>;
                                            })()}
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            {/* Trial Date & Status Admin Controls */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">Trial Date</label>
                                    {isAdmin ? (
                                        <div className="space-y-2">
                                            {student.trial_status === 'Passed' ? (
                                                <div className="p-3 bg-green-50 border-2 border-green-300 rounded-lg">
                                                    <p className="text-sm font-bold text-green-700">✅ Trial Passed - Date is locked</p>
                                                    <p className="text-lg font-bold text-slate-900 mt-1">
                                                        {student.trial_date ? formatDate(student.trial_date) : 'Not scheduled'}
                                                    </p>
                                                </div>
                                            ) : (
                                                <>
                                                    <input
                                                        type="date"
                                                        value={data.trial_date}
                                                        onChange={(e) => setData('trial_date', e.target.value)}
                                                        className="w-full px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-medium"
                                                    />
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            patch(route('students.update', student.id), {
                                                                preserveScroll: true,
                                                            });
                                                        }}
                                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold transition-all"
                                                    >
                                                        Update Date
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-lg font-bold text-slate-900">
                                            {student.trial_date ? formatDate(student.trial_date) : 'Not scheduled'}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-900 mb-2">Trial Status</label>
                                    {isAdmin ? (
                                        student.trial_status === 'Passed' ? (
                                            <div className="p-3 bg-green-50 border-2 border-green-300 rounded-lg">
                                                <p className="text-sm font-bold text-green-700">✅ Trial Passed - Status is locked</p>
                                            </div>
                                        ) : (
                                            <select
                                                value={student.trial_status || 'Pending'}
                                                onChange={(e) => {
                                                    router.patch(route('students.update', student.id), {
                                                        trial_status: e.target.value,
                                                    }, {
                                                        preserveScroll: true,
                                                    });
                                                }}
                                                className="w-full px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                            >
                                                <option value="Pending">Pending ⏳</option>
                                                <option value="Passed">Passed ✅</option>
                                                <option value="Failed">Failed ❌</option>
                                            </select>
                                        )
                                    ) : (
                                        <div className="flex items-center space-x-2">
                                            {student.trial_status === 'Passed' ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-green-100 text-green-800 border border-green-300">
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    Passed ✅
                                                </span>
                                            ) : student.trial_status === 'Failed' ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-red-100 text-red-800 border border-red-300">
                                                    <XCircle className="w-4 h-4 mr-1" />
                                                    Failed ❌
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border border-gray-300">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    Pending ⏳
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                        </div>
                        
                        {/* Practical Sessions */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">🚗 Practical Session Logs</h3>
                            {student.practicalSessions && student.practicalSessions.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200">
                                        <thead className="bg-slate-200/50 backdrop-blur-sm">
                                            <tr>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Date</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Time</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Vehicle</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Instructor</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Status</th>
                                                <th className="px-3 py-2 md:px-6 md:py-3 text-left text-xs font-bold text-slate-900 uppercase">Attendance</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white/40 divide-y divide-slate-200">
                                            {student.practicalSessions.map((session) => (
                                                <tr key={session.id} className="hover:bg-white/60 transition-colors">
                                                    <td className="px-3 py-2 md:px-6 md:py-4 text-xs md:text-sm text-slate-900 font-semibold">
                                                        {formatDate(session.session_date)}
                                                    </td>
                                                    <td className="px-3 py-2 md:px-6 md:py-4 text-xs md:text-sm text-slate-700">
                                                        {new Date(`2000-01-01 ${session.start_time}`).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} - {new Date(`2000-01-01 ${session.end_time}`).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                    </td>
                                                    <td className="px-3 py-2 md:px-6 md:py-4 text-xs md:text-sm text-slate-700">
                                                        {session.vehicle?.vehicle_number || 'N/A'}
                                                    </td>
                                                    <td className="px-3 py-2 md:px-6 md:py-4 text-xs md:text-sm text-slate-700">
                                                        {session.instructor?.name || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                            session.status === 'Completed' 
                                                                ? 'bg-green-100 text-green-800 border border-green-300'
                                                                : session.status === 'Canceled'
                                                                ? 'bg-red-100 text-red-800 border border-red-300'
                                                                : 'bg-blue-100 text-blue-800 border border-blue-300'
                                                        }`}>
                                                            {session.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        {session.is_present === true ? (
                                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 border border-green-300">
                                                                Present
                                                            </span>
                                                        ) : session.is_present === false ? (
                                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 border border-red-300">
                                                                Absent
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 border border-gray-300">
                                                                Not Marked
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <Car className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                    <p className="text-slate-700 font-medium">No practical sessions recorded yet.</p>
                                </div>
                            )}
                        </div>

                        {/* Instructor Feedback (Logbook) */}
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-4 md:p-6">
                            <h3 className="text-xl font-bold text-slate-900 mb-6">📝 Instructor Feedback (Logbook)</h3>
                            {student.logbooks && student.logbooks.length > 0 ? (
                                <div className="space-y-4">
                                    {student.logbooks.map((entry) => (
                                        <div key={entry.id} className="bg-white/50 border border-slate-300 rounded-xl p-6">
                                            <div className="flex items-start justify-between mb-4">
                                                <div>
                                                    <h4 className="text-lg font-bold text-slate-900 mb-1">
                                                        {formatDate(entry.date)}
                                                    </h4>
                                                    <p className="text-sm text-slate-700">
                                                        Instructor: {entry.instructor?.name || 'Unknown'}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    {renderStars(entry.rating, false)}
                                                    <p className="text-xs text-slate-600 mt-1">Rating: {entry.rating}/5</p>
                                                </div>
                                            </div>
                                            {entry.skills_covered && entry.skills_covered.length > 0 && (
                                                <div className="mb-4">
                                                    <h5 className="text-sm font-bold text-slate-900 mb-2">Skills Covered:</h5>
                                                    <div className="flex flex-wrap gap-2">
                                                        {entry.skills_covered.map((skill, idx) => (
                                                            <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 border border-indigo-300">
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {entry.instructor_comments && (
                                                <div>
                                                    <h5 className="text-sm font-bold text-slate-900 mb-2">Comments:</h5>
                                                    <p className="text-sm text-slate-700 leading-relaxed">{entry.instructor_comments}</p>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                    <p className="text-slate-700 font-medium">No logbook entries yet.</p>
                                </div>
                            )}
                        </div>


                    </div>
                )}

                {/* Tab Content - License Issued Step */}
                {activeTab === 'license_issued' && (
                    <div className="space-y-4 md:space-y-6">
                        <div className="rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg p-6 md:p-12 text-center">
                            <div className="mb-6">
                                <span className="text-8xl">🎊</span>
                            </div>
                            <h2 className="text-2xl md:text-4xl font-bold text-slate-900 mb-3 md:mb-4">License Issued Successfully!</h2>
                            
                            {/* Conditional Messaging Based on license_pickup_date */}
                            {!student.license_pickup_date ? (
                                <div className="space-y-4">
                                    <p className="text-xl md:text-2xl font-bold text-slate-900 mb-2">
                                        🎉 Congratulations! You are done with all the tasks.
                                    </p>
                                    <p className="text-lg md:text-xl font-bold text-slate-900">
                                        🕒 Waiting for the license issue.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4 md:space-y-6">
                                    <p className="text-xl md:text-2xl font-bold text-slate-900 mb-4">
                                        ✅ Your license is ready! Come and pick your license.
                                    </p>
                                    
                                    {/* Pick-up Date in Green Glass Box with Countdown */}
                                    <div className="mt-6 md:mt-8 rounded-2xl bg-green-50/80 backdrop-blur-xl border-2 border-green-300 shadow-lg p-4 md:p-8 text-center max-w-3xl mx-auto">
                                        <div className="mb-4">
                                            <p className="text-sm font-bold text-slate-900 mb-2">📅 Pick-up Date</p>
                                            <p className="text-2xl md:text-3xl font-bold text-green-700 mb-6">
                                                {formatDate(student.license_pickup_date)}
                                            </p>
                                        </div>
                                        
                                        {/* Countdown Timer */}
                                        <div className="mt-4">
                                            <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-4">⏰ Countdown</h3>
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
                                                            <p className="text-2xl md:text-3xl font-bold text-red-700 mb-2">⏰ Past Due</p>
                                                            <p className="text-lg font-bold text-slate-900">Pick-up date has passed</p>
                                                        </div>
                                                    );
                                                }
                                                
                                                return (
                                                    <div className="grid grid-cols-3 gap-2 md:gap-4 max-w-2xl mx-auto">
                                                        <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-6">
                                                            <p className="text-2xl md:text-4xl font-bold text-green-700">{days}</p>
                                                            <p className="text-xs md:text-sm font-bold text-slate-900 mt-1 md:mt-2">Days</p>
                                                        </div>
                                                        <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-6">
                                                            <p className="text-2xl md:text-4xl font-bold text-green-700">{hours}</p>
                                                            <p className="text-xs md:text-sm font-bold text-slate-900 mt-1 md:mt-2">Hours</p>
                                                        </div>
                                                        <div className="bg-white/70 backdrop-blur-sm border-2 border-green-300 rounded-xl p-3 md:p-6">
                                                            <p className="text-2xl md:text-4xl font-bold text-green-700">{minutes}</p>
                                                            <p className="text-xs md:text-sm font-bold text-slate-900 mt-1 md:mt-2">Minutes</p>
                                                        </div>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div className="mt-6 md:mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                                        <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                    <Award className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                    <h3 className="font-bold text-slate-900 mb-1">License Category</h3>
                                    <p className="text-lg font-bold text-slate-700">{student.license_category || 'N/A'}</p>
                                </div>
                                        <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                    <Calendar className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                                    <h3 className="font-bold text-slate-900 mb-1">Registration Date</h3>
                                    <p className="text-lg font-bold text-slate-700">{formatDate(student.admission_date)}</p>
                                </div>
                                        <div className="bg-white/50 border border-slate-300 rounded-xl p-4 md:p-6">
                                    <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                                    <h3 className="font-bold text-slate-900 mb-1">Status</h3>
                                    <p className="text-lg font-bold text-green-700">Completed</p>
                                </div>
                            </div>
                            
                            {/* License Pick-up Countdown - Only show if license_pickup_date is set (already shown in conditional messaging above, so this section can be removed or kept for consistency) */}
                            
                            {/* License Pick-up Section */}
                            <div className="mt-6 md:mt-8 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-300 shadow-lg p-4 md:p-6">
                                <h3 className="text-xl font-bold text-slate-900 mb-6">📦 License Pick-up</h3>
                                
                                {student.license_picked_up ? (
                                    <div className="p-4 bg-green-50 border border-green-300 rounded-lg">
                                        <div className="flex items-center justify-center space-x-2 mb-2">
                                            <CheckCircle2 className="w-6 h-6 text-green-600" />
                                            <p className="text-lg font-bold text-green-700">License Picked Up</p>
                                        </div>
                                        {student.license_pickup_date && (
                                            <p className="text-sm font-bold text-slate-900">
                                                Pick-up Date: {formatDate(student.license_pickup_date)}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-bold text-slate-900 mb-2">License Pick-up Date</label>
                                            {isAdmin ? (
                                                <div className="flex items-center justify-center space-x-2">
                                                    <input
                                                        type="date"
                                                        value={data.license_pickup_date}
                                                        onChange={(e) => setData('license_pickup_date', e.target.value)}
                                                        className="px-4 py-2 bg-white/50 backdrop-blur-sm border border-slate-400 rounded-lg text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none shadow-sm font-bold"
                                                    />
                                                    <button
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            patch(route('students.update', student.id), {
                                                                preserveScroll: true,
                                                            });
                                                        }}
                                                        className="px-3 py-1.5 md:px-4 md:py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm md:text-base font-bold transition-all"
                                                    >
                                                        Set Date
                                                    </button>
                                                </div>
                                            ) : (
                                                <p className="text-lg font-bold text-slate-700">
                                                    {student.license_pickup_date ? formatDate(student.license_pickup_date) : 'Not set'}
                                                </p>
                                            )}
                                        </div>
                                        
                                        {isAdmin && (
                                            <button
                                                onClick={handleLicensePickup}
                                                className="w-full px-4 py-2 md:px-6 md:py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-lg hover:shadow-xl"
                                            >
                                                ✅ Mark License as Picked Up
                                            </button>
                                        )}
                                        
                                        {!isAdmin && (
                                            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                                <p className="text-sm font-bold text-slate-900">
                                                    📍 Please visit the office to pick up your license.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            
                            {/* Archiving Section (Admin only) */}
                            {isAdmin && student.license_picked_up && !student.is_archived && (
                                <div className="mt-6 md:mt-8 rounded-2xl bg-yellow-50 border-2 border-yellow-300 shadow-lg p-4 md:p-6">
                                    <h3 className="text-xl font-bold text-slate-900 mb-4">📦 Archive Student</h3>
                                    <p className="text-sm font-bold text-slate-700 mb-4">
                                        Once the license is picked up, you can archive this student to keep the active list clean.
                                        Archived students will be moved to a separate archive view.
                                    </p>
                                    <button
                                        onClick={handleArchive}
                                        className="inline-flex items-center space-x-1 md:space-x-2 px-4 py-2 md:px-6 md:py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-sm md:text-base font-bold transition-all duration-200 shadow-lg hover:shadow-xl"
                                    >
                                        <Archive className="w-4 h-4 md:w-5 md:h-5" />
                                        <span>Archive Student</span>
                                    </button>
                                </div>
                            )}
                            
                            {student.is_archived && (
                                <div className="mt-6 md:mt-8 p-4 bg-gray-100 border border-gray-300 rounded-lg">
                                    <div className="flex items-center justify-center space-x-2">
                                        <Archive className="w-5 h-5 text-gray-600" />
                                        <p className="text-lg font-bold text-gray-700">This student has been archived.</p>
                                    </div>
                                    {student.archived_at && (
                                        <p className="text-sm font-medium text-gray-600 mt-2">
                                            Archived on: {formatDate(student.archived_at)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Payment Modal - Hide for instructors */}
            {showPaymentModal && !user?.is_instructor && (
                <PaymentModal
                    student={student}
                    onClose={() => setShowPaymentModal(false)}
                />
            )}

            {/* Credentials Modal - Admin Only */}
            {isAdmin && showCredentialsModal && student.username && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 md:p-4">
                    <div className="rounded-2xl bg-white/90 backdrop-blur-xl border-2 border-indigo-300 shadow-2xl p-4 md:p-8 max-w-md w-full max-h-[95vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4 md:mb-6">
                            <h3 className="text-xl md:text-2xl font-bold text-slate-900">🔑 Student Credentials</h3>
                            <button
                                onClick={() => setShowCredentialsModal(false)}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                            >
                                <XCircle className="w-5 h-5 text-slate-600" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">Username</label>
                                <div className="flex items-center space-x-2">
                                    <p className="text-sm md:text-lg font-bold text-slate-900 flex-1 bg-white/50 px-3 py-2 md:px-4 md:py-2 rounded-lg border border-slate-300 break-all">{student.username}</p>
                                    <button
                                        onClick={() => navigator.clipboard.writeText(student.username)}
                                        className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                        title="Copy Username"
                                    >
                                        <FileText className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">Password</label>
                                <div className="flex items-center space-x-2">
                                    <p className="text-sm md:text-lg font-bold text-slate-900 flex-1 bg-white/50 px-3 py-2 md:px-4 md:py-2 rounded-lg border border-slate-300 break-all">
                                        {showPassword ? (plainPassword || 'Not available') : '••••••••'}
                                    </p>
                                    <button
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                        title={showPassword ? 'Hide Password' : 'Show Password'}
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                    {showPassword && plainPassword && (
                                        <button
                                            onClick={() => navigator.clipboard.writeText(plainPassword)}
                                            className="p-2 bg-indigo-100 hover:bg-indigo-200 text-slate-900 rounded-lg transition-all"
                                            title="Copy Password"
                                        >
                                            <FileText className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                            {student.email && (
                                <div>
                                <label className="block text-sm font-bold text-slate-900 mb-2 whitespace-nowrap">Email (Login)</label>
                                <p className="text-xs md:text-sm font-bold text-slate-900 bg-white/50 px-3 py-2 md:px-4 md:py-2 rounded-lg border border-slate-300 break-all">{student.email}</p>
                                </div>
                            )}
                        </div>
                        <div className="mt-6 pt-6 border-t border-slate-300">
                            <p className="text-xs font-bold text-slate-900 text-center">
                                ⚠️ Save these credentials securely. Password cannot be retrieved later.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={() => {
                    setDeleting(true);
                    router.delete(route('students.destroy', student.id), {
                        preserveScroll: false,
                        onSuccess: () => {
                            router.visit(route('students.index'));
                        },
                        onError: () => {
                            setDeleting(false);
                        },
                    });
                }}
                title="Delete Student"
                message={`Are you sure you want to delete "${student.full_name}"? All associated data (payments, sessions, documents, user account) will be permanently deleted.`}
                itemName="student"
                processing={deleting}
            />
        </AuthenticatedLayout>
    );
}
