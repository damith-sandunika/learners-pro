<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\UpdateStudentRequest;
use App\Models\Student;
use App\Services\StudentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\Encoders\WebpEncoder;

/**
 * Student Controller
 * 
 * Handles all student-related HTTP requests.
 * Uses StudentService for business logic.
 * All operations are automatically scoped to user's branch via Global Scope.
 * 
 * @package App\Http\Controllers
 */
class StudentController extends Controller
{
    /**
     * Student Service instance.
     * 
     * @var StudentService
     */
    protected StudentService $studentService;

    /**
     * Constructor.
     * 
     * @param StudentService $studentService
     */
    public function __construct(StudentService $studentService)
    {
        $this->studentService = $studentService;
    }

    /**
     * Display a listing of students.
     * 
     * Shows paginated list with search and filter capabilities.
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $user = auth()->user();
        
        $filters = [
            'search' => $request->get('search'),
            'status' => $request->get('status'),
            'branch_id' => $request->get('branch_id'),
            'license_category' => $request->get('license_category'),
            'sort_by' => $request->get('sort_by'),
            'sort_order' => $request->get('sort_order'),
            'is_archived' => $request->get('is_archived', false), // Exclude archived by default
            'include_archived' => $request->get('include_archived', false),
        ];

        $students = $this->studentService->getAllStudents($filters, 15);

        // Get branches for filter dropdown (only for super admins)
        $branches = null;
        if ($user && $user->isSuperAdmin()) {
            $branches = \App\Models\Branch::orderBy('name')->get(['id', 'name']);
        }

        return Inertia::render('Students/Index', [
            'students' => $students,
            'filters' => $filters,
            'branches' => $branches,
        ]);
    }

    /**
     * Show the form for creating a new student.
     * 
     * @return Response
     */
    public function create(): Response
    {
        $user = auth()->user();
        
        // Get branches for selection (only for super admins)
        $branches = null;
        if ($user && $user->isSuperAdmin()) {
            $branches = \App\Models\Branch::orderBy('name')->get(['id', 'name']);
        }
        
        // Get all license categories for the dropdown
        $licenseCategories = \App\Models\LicenseCategory::orderBy('letter')->get(['id', 'letter', 'name']);

        return Inertia::render('Students/Create', [
            'branches' => $branches,
            'licenseCategories' => $licenseCategories,
        ]);
    }

    /**
     * Store a newly created student.
     * 
     * Handles student registration with optional initial payment.
     * Uses database transaction to ensure data integrity.
     * 
     * @param StoreStudentRequest $request
     * @return RedirectResponse
     */
    public function store(StoreStudentRequest $request): RedirectResponse
    {
        // Only super_admin or branch_manager can create students
        $user = auth()->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'You do not have permission to create students.');
        }

        $data = $request->validated();

        // Prepare initial payment data if provided
        $initialPayment = null;
        if (isset($data['initial_payment']) && $data['initial_payment'] > 0) {
            $initialPayment = [
                'amount' => $data['initial_payment'],
                'payment_date' => $data['initial_payment_date'] ?? now(),
                'remarks' => $data['initial_payment_remarks'] ?? 'Initial payment',
            ];
        }

        // Remove initial payment fields from student data
        unset($data['initial_payment'], $data['initial_payment_date'], $data['initial_payment_remarks']);
        unset($data['profile_picture']);

        try {
            return \DB::transaction(function () use ($data, $initialPayment) {
                $student = $this->studentService->createStudent($data, $initialPayment);

                // Reload student with user relationship
                $student->refresh();
                $student->load('user');

                $loginEmail = $student->user->email ?? $student->email;
                
                // If initial payment was made, flash payment ID for automatic receipt opening
                if ($initialPayment && $initialPayment['amount'] > 0) {
                    $latestPayment = $student->payments()->latest()->first();
                    if ($latestPayment) {
                        session()->flash('print_payment_id', $latestPayment->id);
                    }
                }
                
                return redirect()
                    ->route('students.show', $student->id)
                    ->with('success', 'Student registered successfully. User account created. Student can now log in with email: ' . $loginEmail);
            });
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to register student: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified student with full details.
     * 
     * Returns student with payment history and practical session logs.
     * 
     * @param Student $student
     * @return Response
     */
    public function show(Student $student): Response
    {
        // Student is already resolved via route model binding and Global Scope
        
        // Strict branch access check: Instructors and Branch Managers can only view their own branch students
        $user = auth()->user();
        if ($user && !$user->isSuperAdmin()) {
            if ($student->branch_id !== $user->branch_id) {
                abort(403, 'You do not have access to this student.');
            }
        }

        // Load all required relationships
        $student->load([
            'documents' => function ($query) {
                $query->orderBy('uploaded_at', 'desc');
            },
            'logbooks' => function ($query) {
                // Load ALL logbook entries with instructor information
                // This ensures attendance and feedback sync across all views
                $query->with('instructor:id,name,role')->orderBy('date', 'desc')->orderBy('created_at', 'desc');
            },
            'quizResults' => function ($query) {
                $query->with('quiz')->orderBy('completed_at', 'desc');
            },
            'practicalSessions' => function ($query) {
                // Load ALL practical sessions with instructor and vehicle
                // This ensures attendance and session data sync across all views
                $query->with([
                    'vehicle:id,vehicle_number,model',
                    'instructor:id,name,role',
                    'markedBy:id,name,role' // Include who marked attendance
                ])->orderBy('session_date', 'desc');
            },
            'payments' => function ($query) {
                $query->orderBy('payment_date', 'desc');
            },
            'tasks' => function ($query) {
                // Load ALL tasks regardless of who completed them
                // Include completedBy relationship with role to determine admin status
                // Note: We load full User model to compute is_super_admin and is_branch_manager
                $query->with('completedBy:id,name,role')->orderBy('order');
            },
            'examAttempts' => function ($query) {
                $query->orderBy('attempt_number', 'desc');
            },
            'examTaskCompletions' => function ($query) {
                $query->with(['examTask', 'instructor'])->orderBy('date', 'desc')->orderBy('start_time', 'desc');
            },
            'taskCompletions' => function ($query) {
                $query->with(['studentTask', 'vehicle', 'instructor'])->orderBy('date', 'desc')->orderBy('start_time', 'desc');
            },
            'examTasks' => function ($query) {
                $query->with(['examTask', 'completedBy'])->orderBy('exam_task_id');
            },
            'licenseCategories', // Load license categories with pivot data
            'branch',
        ]);
        
        // Calculate best quiz score
        $bestQuizScore = $student->getBestQuizScore();
        
        // Get plain password for admin viewing (if exists and user is admin)
        $plainPassword = null;
        if (auth()->check() && (auth()->user()->isAdmin() || auth()->user()->isSuperAdmin())) {
            $plainPassword = $student->plain_password;
        }
        
        // Get all license categories for this student with their tasks
        $categoriesWithTasks = $student->licenseCategories()->with('tasks')->get()->map(function ($category) use ($student) {
            // Get tasks for this category
            $categoryTasks = $category->tasks;
            
            // Match student tasks to category tasks by task_name AND license_category_id
            $tasksWithStatus = $categoryTasks->map(function ($categoryTask) use ($student, $category) {
                $studentTask = $student->tasks->first(function ($st) use ($categoryTask, $category) {
                    return $st->task_name === $categoryTask->task_name 
                        && $st->license_category_id == $category->id;
                });
                
                // If student task doesn't exist, create a virtual one based on category task
                if (!$studentTask) {
                    return (object) [
                        'id' => 'cat_' . $categoryTask->id, // Virtual ID
                        'task_name' => $categoryTask->task_name,
                        'description' => $categoryTask->description,
                        'order' => $categoryTask->order,
                        'is_completed' => false,
                        'completed_at' => null,
                        'completed_by' => null,
                        'instructor_notes' => null,
                        'category_id' => $category->id,
                    ];
                }
                
                // Transform student task to include category_id and ensure license_category_id is set
                $taskArray = $studentTask->toArray();
                $taskArray['category_id'] = $category->id;
                // Ensure license_category_id is in the array (it should already be from toArray())
                if (!isset($taskArray['license_category_id'])) {
                    $taskArray['license_category_id'] = $category->id;
                }
                
                // Ensure completed_by is properly formatted
                if ($taskArray['is_completed'] && $studentTask->completedBy) {
                    $taskArray['completed_by'] = [
                        'id' => $studentTask->completedBy->id,
                        'name' => $studentTask->completedBy->name,
                        'role' => $studentTask->completedBy->role,
                    ];
                } else {
                    $taskArray['completed_by'] = null;
                }
                
                return (object) $taskArray;
            })->sortBy('order')->values();
            
            return [
                'id' => $category->id,
                'letter' => $category->letter,
                'name' => $category->name,
                'description' => $category->description,
                'pivot' => $category->pivot,
                'tasks' => $tasksWithStatus,
            ];
        });

        // Get all active exam tasks (theory lessons) with completion status from both
        // StudentExamTask (admin toggle) and examTaskCompletions (instructor session progress).
        $allExamTasks = \App\Models\ExamTask::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get();

        $examTasks = $allExamTasks->map(function ($examTask) use ($student) {
            $studentExamTask = $student->examTasks->firstWhere('exam_task_id', $examTask->id);
            $latestCompletion = $student->examTaskCompletions
                ->first(fn ($c) => (int) $c->exam_task_id === (int) $examTask->id);

            $fromTask = $studentExamTask && $studentExamTask->is_completed;
            $fromCompletion = $latestCompletion !== null;
            $isCompleted = $fromTask || $fromCompletion;

            $completedAt = null;
            $completedBy = null;
            if ($fromTask && $studentExamTask->completedBy) {
                $completedAt = $studentExamTask->completed_at;
                $completedBy = [
                    'id' => $studentExamTask->completedBy->id,
                    'name' => $studentExamTask->completedBy->name,
                    'role' => $studentExamTask->completedBy->role,
                    'is_super_admin' => $studentExamTask->completedBy->isSuperAdmin(),
                    'is_branch_manager' => $studentExamTask->completedBy->isBranchManager(),
                ];
            } elseif ($fromCompletion && $latestCompletion->instructor) {
                $completedAt = $latestCompletion->date;
                $completedBy = [
                    'id' => $latestCompletion->instructor->id,
                    'name' => $latestCompletion->instructor->name,
                    'role' => 'instructor',
                    'is_super_admin' => false,
                    'is_branch_manager' => false,
                ];
            }

            return [
                'id' => $examTask->id,
                'task_name' => $examTask->task_name,
                'description' => $examTask->description,
                'order' => $examTask->order,
                'is_completed' => $isCompleted,
                'completed_at' => $completedAt,
                'completed_by' => $completedBy,
                'notes' => $studentExamTask?->notes ?? $latestCompletion?->notes,
                'student_exam_task_id' => $studentExamTask?->id,
            ];
        });

        // Transform tasks to include computed flags for completedBy user
        // This ensures frontend has access to is_super_admin and is_branch_manager flags
        $student->tasks->transform(function ($task) {
            if ($task->completedBy) {
                // Append computed role flags for frontend use
                $task->completedBy->is_super_admin = $task->completedBy->isSuperAdmin();
                $task->completedBy->is_branch_manager = $task->completedBy->isBranchManager();
                $task->completedBy->is_instructor = $task->completedBy->isInstructor();
            }
            return $task;
        });

        // Legacy: Get single license category for backward compatibility
        $licenseCategory = $student->getLicenseCategoryModel();
        $categoryTasks = $licenseCategory ? $licenseCategory->load('tasks')->tasks : collect([]);

        return Inertia::render('Students/Show', [
            'student' => $student,
            'bestQuizScore' => $bestQuizScore,
            'plainPassword' => $plainPassword,
            'categoryTasks' => $categoryTasks, // Legacy support
            'categoriesWithTasks' => $categoriesWithTasks, // New: All categories with tasks
            'examTasks' => $examTasks,
        ]);
    }

    /**
     * Show the form for editing the specified student.
     * 
     * @param Student $student
     * @return Response
     */
    public function edit(Student $student): Response
    {
        // Student is already resolved via route model binding and Global Scope
        
        // Strict branch access check: Instructors and Branch Managers can only edit their own branch students
        $user = auth()->user();
        if ($user && !$user->isSuperAdmin()) {
            if ($student->branch_id !== $user->branch_id) {
                abort(403, 'You do not have access to this student.');
            }
        }

        // Get all license categories for the dropdown
        $licenseCategories = \App\Models\LicenseCategory::orderBy('letter')->get(['id', 'letter', 'name']);
        
        // Load license categories relationship for multi-select
        $student->load('licenseCategories');

        return Inertia::render('Students/Edit', [
            'student' => $student,
            'licenseCategories' => $licenseCategories,
        ]);
    }

    /**
     * Update the specified student.
     * 
     * Handles both full updates and partial updates (e.g., exam tracking).
     * 
     * @param Request $request
     * @param Student $student
     * @return RedirectResponse
     */
    public function update(Request $request, Student $student): RedirectResponse
    {
        // Only super_admin or branch_manager can update students
        $user = auth()->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'You do not have permission to update students.');
        }
        
        // Strict branch access check: Branch Managers can only update their own branch students
        if (!$user->isSuperAdmin()) {
            if ($student->branch_id !== $user->branch_id) {
                abort(403, 'You do not have access to this student.');
            }
        }

        try {
            // Initialize ImageManager for WebP compression
            $manager = new ImageManager(new Driver());
            
            // Helper function to compress and save image
            $compressAndSave = function($file, $prefix, $studentId) use ($manager) {
                // If it's not an image (e.g. PDF), just store it normally
                if (!str_starts_with($file->getMimeType(), 'image/')) {
                    $filename = time() . '_' . $prefix . '_' . $studentId . '.' . $file->getClientOriginalExtension();
                    return $file->storeAs('student_documents', $filename, 'public');
                }
                
                $filename = time() . '_' . $prefix . '_' . $studentId . '.webp';
                $image = $manager->decode($file);
                // Resize if too large and compress heavily
                $image->scaleDown(width: 1200);
                $encoded = $image->encode(new WebpEncoder(quality: 40)); // 40% quality for maximum compression
                
                \Storage::disk('public')->put('student_documents/' . $filename, $encoded->toString());
                return 'student_documents/' . $filename;
            };

            // Handle document uploads with compression
            if ($request->hasFile('nic_copy')) {
                $student->nic_copy_path = $compressAndSave($request->file('nic_copy'), 'nic', $student->id);
                $student->save();
            }
            
            if ($request->hasFile('medical_report')) {
                $student->medical_report_path = $compressAndSave($request->file('medical_report'), 'medical', $student->id);
                $student->save();
            }
            
            if ($request->hasFile('application_form')) {
                $student->application_form_path = $compressAndSave($request->file('application_form'), 'application', $student->id);
                $student->save();
            }
            
            // Handle document verification
            // Handle document verification flags (separate columns for each document)
            if ($request->has('nic_front_verified')) {
                $student->nic_front_verified = $request->boolean('nic_front_verified');
                $student->save();
            }
            
            if ($request->has('nic_back_verified')) {
                $student->nic_back_verified = $request->boolean('nic_back_verified');
                $student->save();
            }
            
            if ($request->has('medical_report_verified')) {
                $student->medical_report_verified = $request->boolean('medical_report_verified');
                $student->save();
            }
            
            if ($request->has('application_form_verified')) {
                $student->application_form_verified = $request->boolean('application_form_verified');
                $student->save();
            }
            
            // Auto-progress to Step 2 if all documents are verified (four documents)
            if ($student->nic_front_verified && $student->nic_back_verified && $student->medical_report_verified && $student->application_form_verified && $student->current_step === 'registration') {
                $student->current_step = 'written_exam';
                $student->save();
            }
            
            // Handle exam status and attempt tracking
            if ($request->has('exam_status')) {
                $newStatus = $request->input('exam_status');
                $oldStatus = $student->exam_status;
                
                // Only process if status actually changed
                if ($newStatus !== $oldStatus) {
                    if ($newStatus === 'Passed') {
                        // If passing, mark written exam as completed and unlock trial
                        $student->exam_status = 'Passed';
                        
                        // CRITICAL: Set written_exam_date - use exam_scheduled_date if available, otherwise use now()
                        if (!$student->written_exam_date) {
                            $student->written_exam_date = $student->exam_scheduled_date ? \Carbon\Carbon::parse($student->exam_scheduled_date) : now();
                        }
                        
                        // Create exam attempt record if exam_date exists
                        if ($student->exam_scheduled_date) {
                            $attemptNumber = $student->examAttempts()->count() + 1;
                            \App\Models\ExamAttempt::create([
                                'student_id' => $student->id,
                                'exam_date' => $student->exam_scheduled_date,
                                'status' => 'Passed',
                                'attempt_number' => $attemptNumber,
                            ]);
                            
                            // CRITICAL: Use exam_scheduled_date for written_exam_date if not already set
                            if (!$student->written_exam_date) {
                                $student->written_exam_date = \Carbon\Carbon::parse($student->exam_scheduled_date);
                            }
                            
                            // Clear scheduled date - no more exams needed
                            $student->exam_scheduled_date = null;
                        }
                        
                        // Unlock trial step
                        if ($student->current_step === 'written_exam') {
                            $student->current_step = 'trial';
                        }
                    } elseif ($newStatus === 'Failed') {
                        // If failing, save attempt to history and allow new exam date
                        $student->exam_status = 'Failed';
                        
                        // Create exam attempt record if exam_date exists
                        if ($student->exam_scheduled_date) {
                            $attemptNumber = $student->examAttempts()->count() + 1;
                            \App\Models\ExamAttempt::create([
                                'student_id' => $student->id,
                                'exam_date' => $student->exam_scheduled_date,
                                'status' => 'Failed',
                                'attempt_number' => $attemptNumber,
                            ]);
                            
                            // Clear scheduled date to allow admin to set new date
                            $student->exam_scheduled_date = null;
                        }
                    }
                    
                    $student->save();
                }
            }
            
            // Handle trial status
            if ($request->has('trial_status')) {
                $student->trial_status = $request->input('trial_status');
                $student->save();
            }
            
            // Handle license pick-up - Auto-archive and purge files
            if ($request->has('license_picked_up')) {
                $wasPickedUp = $student->license_picked_up;
                $student->license_picked_up = $request->boolean('license_picked_up');
                
                if ($student->license_picked_up && !$wasPickedUp) {
                    // First time picking up - set date and auto-archive
                    if (!$student->license_pickup_date) {
                        $student->license_pickup_date = now();
                    }
                    
                    // Auto-archive the student
                    $student->is_archived = true;
                    $student->archived_at = now();
                    
                    // Purge physical files but keep database records
                    $filesToPurge = [
                        'profile_picture' => $student->profile_picture,
                        'nic_copy_path' => $student->nic_copy_path,
                        'medical_report_path' => $student->medical_report_path,
                        'application_form_path' => $student->application_form_path,
                    ];
                    
                    foreach ($filesToPurge as $field => $filePath) {
                        if ($filePath) {
                            try {
                                \Storage::disk('public')->delete($filePath);
                                // Set path to NULL in database (keep text data for reports)
                                $student->$field = null;
                            } catch (\Exception $e) {
                                \Log::warning("Failed to delete file for archived student: {$field}", [
                                    'student_id' => $student->id,
                                    'file_path' => $filePath,
                                    'error' => $e->getMessage(),
                                ]);
                            }
                        }
                    }
                    
                    // User account will be blocked on login attempt (checked in AuthenticatedSessionController)
                }
                $student->save();
            }
            
            // Handle manual archiving (if not already archived via license pickup)
            if ($request->has('is_archived') && !$student->license_picked_up) {
                $wasArchived = $student->is_archived;
                $student->is_archived = $request->boolean('is_archived');
                
                if ($student->is_archived && !$wasArchived) {
                    $student->archived_at = now();
                    
                    // Purge files on manual archive too
                    $filesToPurge = [
                        'profile_picture' => $student->profile_picture,
                        'nic_copy_path' => $student->nic_copy_path,
                        'medical_report_path' => $student->medical_report_path,
                        'application_form_path' => $student->application_form_path,
                    ];
                    
                    foreach ($filesToPurge as $field => $filePath) {
                        if ($filePath) {
                            try {
                                \Storage::disk('public')->delete($filePath);
                                $student->$field = null;
                            } catch (\Exception $e) {
                                \Log::warning("Failed to delete file for archived student: {$field}", [
                                    'student_id' => $student->id,
                                    'file_path' => $filePath,
                                    'error' => $e->getMessage(),
                                ]);
                            }
                        }
                    }
                    
                    // User account will be blocked on login attempt (checked in AuthenticatedSessionController)
                } elseif (!$student->is_archived) {
                    $student->archived_at = null;
                }
                $student->save();
            }
            
            // Handle credential generation
            if ($request->has('generate_credentials')) {
                $username = 'STU' . str_pad($student->id, 6, '0', STR_PAD_LEFT);
                $password = strtoupper(bin2hex(random_bytes(4))); // 8 character random password
                
                $student->username = $username;
                $student->password = \Hash::make($password);
                $student->raw_password = encrypt($password); // Store encrypted raw password for admin viewing
                $student->credentials_generated_at = now();
                $student->save();
                
                // Create or update User account for student login
                if ($student->email) {
                    $user = \App\Models\User::where('email', $student->email)->first();
                    if (!$user) {
                        $user = \App\Models\User::create([
                            'name' => $student->full_name,
                            'email' => $student->email,
                            'password' => \Hash::make($password),
                            'role' => \App\UserRole::STUDENT->value,
                            'branch_id' => $student->branch_id,
                        ]);
                    } else {
                        // Update password if user exists
                        $user->password = \Hash::make($password);
                        $user->save();
                    }
                }
                
                return redirect()
                    ->route('students.show', $student->id)
                    ->with('success', 'Credentials generated successfully.')
                    ->with('generated_username', $username)
                    ->with('generated_password', $password)
                    ->with('generated_email', $student->email);
            }
            
            // If it's a step progression update
            if ($request->has('current_step')) {
                $request->validate([
                    'current_step' => ['required', 'string', 'in:registration,written_exam,trial,license_issued'],
                ]);
                
                $nextStep = $request->input('current_step');
                
                // Check if student can proceed to this step
                if (!$student->canProceedToStep($nextStep)) {
                    return redirect()
                        ->back()
                        ->with('error', 'Cannot proceed to this step. Please complete the previous step requirements.');
                }
                
                $student->current_step = $nextStep;
                
                // Set dates when progressing steps
                if ($nextStep === 'written_exam' && !$student->written_exam_date) {
                    $student->written_exam_date = now();
                } elseif ($nextStep === 'trial') {
                    // When moving to trial, ensure exam is passed
                    if ($student->exam_status !== 'Passed') {
                        $student->exam_status = 'Passed';
                    }
                    if (!$student->trial_date) {
                        $student->trial_date = now();
                    }
                } elseif ($nextStep === 'license_issued' && !$student->license_issued_date) {
                    $student->license_issued_date = now();
                    $student->exam_status = 'Passed';
                }
                
                $student->save();
                
                return redirect()
                    ->route('students.show', $student->id)
                    ->with('success', 'Student progress updated successfully.');
            }
            
            // Handle exam status update
            if ($request->has('exam_status')) {
                $request->validate([
                    'exam_status' => ['required', 'string', 'in:Pending,Passed,Failed'],
                ]);
                $student->exam_status = $request->input('exam_status');
                $student->save();
            }
            
            // If it's a partial update (e.g., exam tracking), validate manually
            if ($request->has('medical_date') || $request->has('written_exam_date') || $request->has('trial_date') || $request->has('medical_completed') || $request->has('application_submitted') || $request->has('exam_scheduled_date') || $request->has('license_pickup_date')) {
                $request->validate([
                    'medical_date' => ['nullable', 'date'],
                    'written_exam_date' => ['nullable', 'date'],
                    'trial_date' => ['nullable', 'date'],
                    'license_issued_date' => ['nullable', 'date'],
                    'exam_scheduled_date' => ['nullable', 'date'],
                    'license_pickup_date' => ['nullable', 'date'],
                    'medical_completed' => ['nullable', 'boolean'],
                    'application_submitted' => ['nullable', 'boolean'],
                ]);
                
                // Payment Gate: Prevent trial date scheduling if balance > 0
                if ($request->has('trial_date') && $request->trial_date) {
                    // Refresh student to get latest balance
                    $student->refresh();
                    if ($student->balance > 0) {
                        return redirect()
                            ->back()
                            ->with('error', 'Full payment required. You must clear the outstanding balance of LKR ' . number_format($student->balance, 2) . ' before scheduling the Practical Trial.');
                    }
                }
            }

            // Get data from request - we handle validation manually for different update types
            $data = $request->all();
            
            // Handle training_time_period update (separate from regular update)
            if ($request->has('training_time_period')) {
                $request->validate([
                    'training_time_period' => ['required', 'integer', 'min:0'],
                ]);
                $student->training_time_period = $request->input('training_time_period');
                $student->save();
                
                return redirect()
                    ->back()
                    ->with('success', 'Training time period updated successfully.');
            }
            
            // Handle license categories sync
            if ($request->has('license_categories')) {
                $request->validate([
                    'license_categories' => ['nullable', 'array'],
                    'license_categories.*' => ['integer', 'exists:license_categories,id'],
                ]);
                $student->licenseCategories()->sync($request->input('license_categories', []));
            }
            
            // Only update student fields if there's actual data to update (not just special operations)
            $hasRegularFields = $request->hasAny([
                'full_name', 'nic', 'phone', 'email', 'address', 'date_of_birth',
                'license_category', 'package_price', 'admission_date', 'status',
                'medical_date', 'written_exam_date', 'trial_date', 'exam_scheduled_date',
                'license_pickup_date', 'medical_completed', 'application_submitted',
                'index_number', 'medical_report_number', 'bc_number'
            ]);
            
            if ($hasRegularFields) {
                // Validate and update student data
                $validatedData = $request->validate([
                    'full_name' => ['sometimes', 'required', 'string', 'max:191'],
                    'nic' => ['sometimes', 'nullable', 'string', 'max:50', 'unique:students,nic,' . $student->id],
                    'phone' => ['sometimes', 'nullable', 'string', 'max:20'],
                    'email' => ['sometimes', 'nullable', 'email', 'max:255'],
                    'address' => ['sometimes', 'nullable', 'string'],
                    'date_of_birth' => ['sometimes', 'nullable', 'date'],
                    'license_category' => ['sometimes', 'nullable', 'string', 'max:10'],
                    'package_price' => ['sometimes', 'nullable', 'numeric', 'min:0'],
                    'admission_date' => ['sometimes', 'nullable', 'date'],
                    'status' => ['sometimes', 'nullable', 'string'],
                    'password' => ['sometimes', 'nullable', 'string', 'min:6'],
                    'medical_date' => ['sometimes', 'nullable', 'date'],
                    'written_exam_date' => ['sometimes', 'nullable', 'date'],
                    'trial_date' => ['sometimes', 'nullable', 'date'],
                    'exam_scheduled_date' => ['sometimes', 'nullable', 'date'],
                    'license_pickup_date' => ['sometimes', 'nullable', 'date'],
                    'medical_completed' => ['sometimes', 'nullable', 'boolean'],
                    'application_submitted' => ['sometimes', 'nullable', 'boolean'],
                    'index_number' => ['sometimes', 'nullable', 'string', 'max:191'],
                    'medical_report_number' => ['sometimes', 'nullable', 'string', 'max:191'],
                    'bc_number' => ['sometimes', 'nullable', 'string', 'max:191'],
                    'license_number' => ['sometimes', 'nullable', 'string', 'max:191'],
                    'license_issued_date' => ['sometimes', 'nullable', 'date'],
                ]);
                
                // Payment Gate: Prevent trial date scheduling if balance > 0
                if (isset($validatedData['trial_date']) && $validatedData['trial_date']) {
                    // Refresh student to get latest balance
                    $student->refresh();
                    if ($student->balance > 0) {
                        return redirect()
                            ->back()
                            ->with('error', 'Full payment required. You must clear the outstanding balance of LKR ' . number_format($student->balance, 2) . ' before scheduling the Practical Trial.');
                    }
                }
                
                // Student is already resolved via route model binding and Global Scope
                $student = $this->studentService->updateStudent($student->id, $validatedData);
                
                // Recalculate balance if package_price changed
                if (isset($validatedData['package_price'])) {
                    $student->calculateBalance();
                }
                
                // Sync user account if email, name, or password changed
                $student->refresh(); // Reload to get updated values
                if ($student->user_id) {
                    $user = \App\Models\User::find($student->user_id);
                    if ($user) {
                        $needsUpdate = false;
                        if (isset($validatedData['email']) && $validatedData['email'] !== $user->email) {
                            $user->email = $validatedData['email'];
                            $needsUpdate = true;
                        }
                        if (isset($validatedData['full_name']) && $validatedData['full_name'] !== $user->name) {
                            $user->name = $validatedData['full_name'];
                            $needsUpdate = true;
                        }
                        if ($request->has('password') && !empty($request->password)) {
                            $user->password = \Hash::make($request->password);
                            $needsUpdate = true;
                        }
                        if ($needsUpdate) {
                            $user->save();
                        }
                    }
                } elseif (isset($validatedData['email']) && !empty($validatedData['email'])) {
                    // If student doesn't have a user account but has email, create one
                    $loginEmail = $validatedData['email'];
                    $plainPassword = $request->password ?? strtoupper(bin2hex(random_bytes(4)));
                    
                    $newUser = \App\Models\User::create([
                        'name' => $validatedData['full_name'] ?? $student->full_name,
                        'email' => $loginEmail,
                        'password' => \Hash::make($plainPassword),
                        'role' => \App\UserRole::STUDENT->value,
                        'branch_id' => $student->branch_id,
                    ]);
                    
                    $student->user_id = $newUser->id;
                    $student->save();
                }
            }

            // Recalculate balance if package_price changed
            if (isset($data['package_price'])) {
                $student->calculateBalance();
            }

            return redirect()
                ->route('students.show', $student->id)
                ->with('success', 'Student updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update student: ' . $e->getMessage());
        }
    }

    /**
     * Update trial status for a specific license category.
     * 
     * @param Request $request
     * @param Student $student
     * @param \App\Models\LicenseCategory $category
     * @return RedirectResponse
     */
    public function updateTrialCategory(Request $request, Student $student, \App\Models\LicenseCategory $category): RedirectResponse
    {
        // Only super_admin or branch_manager can update trial status
        $user = auth()->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'You do not have permission to update trial status.');
        }

        // Payment Gate: Prevent trial status update if balance > 0
        $student->refresh();
        if ($student->balance > 0) {
            return redirect()
                ->back()
                ->with('error', 'Full payment required. You must clear the outstanding balance of LKR ' . number_format($student->balance, 2) . ' before marking trial results.');
        }

        $request->validate([
            'status' => ['required', 'string', 'in:pass,fail'],
            'result_date' => ['nullable', 'date'],
            'retake_date' => ['nullable', 'date'],
        ]);

        try {
            // Check if student has this category
            if (!$student->licenseCategories()->where('license_categories.id', $category->id)->exists()) {
                return redirect()
                    ->back()
                    ->with('error', 'Student is not enrolled in this license category.');
            }

            // Prepare pivot update data
            $pivotData = [
                'status' => $request->input('status'),
                'result_date' => $request->input('result_date') ?? now(),
            ];
            
            // CRITICAL: Trial Retake Logic
            // If status is 'fail' and retake_date is provided, reset status to 'pending' to allow new attempt
            if ($request->input('status') === 'fail' && $request->has('retake_date') && $request->input('retake_date')) {
                // When a retake_date is set, reset status to 'pending' so admin can mark Pass/Fail again
                $pivotData['status'] = 'pending';
                $pivotData['retake_date'] = $request->input('retake_date');
            } elseif ($request->input('status') === 'fail' && !$request->has('retake_date')) {
                // If just marking as fail without retake_date, keep status as 'fail'
                $pivotData['status'] = 'fail';
                // Don't clear existing retake_date if it exists
            } elseif ($request->input('status') === 'pass') {
                // Clear retake_date if status is changed to pass
                $pivotData['retake_date'] = null;
            }

            // Update pivot table
            $student->licenseCategories()->updateExistingPivot($category->id, $pivotData);

            // CRITICAL: Only allow Step 4 progression if ALL categories have status = 'pass'
            // Check if all categories have passed
            $allCategoriesPassed = $student->licenseCategories()
                ->wherePivot('status', 'pass')
                ->count() === $student->licenseCategories()->count() && $student->licenseCategories()->count() > 0;

            // Only move to Step 4 if ALL categories have passed
            if ($allCategoriesPassed && $student->current_step === 'trial') {
                $student->current_step = 'license_issued';
                $student->save();
            } elseif (!$allCategoriesPassed && $student->current_step === 'license_issued') {
                // If any category fails after being at Step 4, revert to trial
                $student->current_step = 'trial';
                $student->save();
            }

            return redirect()
                ->back()
                ->with('success', 'Trial status updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to update trial status: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified student.
     * 
     * @param Student $student
     * @return RedirectResponse
     */
    public function destroy(Student $student): RedirectResponse
    {
        $user = auth()->user();
        if (!$user || (!$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'Only Super Admins and Branch Managers can delete students.');
        }

        try {
            // Student is already resolved via route model binding and Global Scope
            $this->studentService->deleteStudent($student->id);

            return redirect()
                ->route('students.index')
                ->with('success', 'Student deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete student: ' . $e->getMessage());
        }
    }
}
