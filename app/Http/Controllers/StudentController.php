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

        try {
            $student = $this->studentService->createStudent($data, $initialPayment);

            // Reload student with user relationship to get login email
            $student->refresh();
            $student->load('user');

            // Get the login email (from user account or student email)
            $loginEmail = $student->user->email ?? $student->email;
            
            return redirect()
                ->route('students.show', $student->id)
                ->with('success', 'Student registered successfully. User account created. Student can now log in with email: ' . $loginEmail);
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
            'branch',
        ]);
        
        // Calculate best quiz score
        $bestQuizScore = $student->getBestQuizScore();
        
        // Get plain password for admin viewing (if exists and user is admin)
        $plainPassword = null;
        if (auth()->check() && (auth()->user()->isAdmin() || auth()->user()->isSuperAdmin())) {
            $plainPassword = $student->plain_password;
        }
        
        // Get license category and its tasks
        $licenseCategory = $student->getLicenseCategoryModel();
        $categoryTasks = $licenseCategory ? $licenseCategory->load('tasks')->tasks : collect([]);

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

        return Inertia::render('Students/Show', [
            'student' => $student,
            'bestQuizScore' => $bestQuizScore,
            'plainPassword' => $plainPassword,
            'categoryTasks' => $categoryTasks,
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

        // Get all license categories for the dropdown
        $licenseCategories = \App\Models\LicenseCategory::orderBy('letter')->get(['id', 'letter', 'name']);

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

        try {
            // Handle document uploads
            if ($request->hasFile('nic_copy')) {
                $file = $request->file('nic_copy');
                $filename = time() . '_nic_' . $student->id . '.' . $file->getClientOriginalExtension();
                $path = $file->storeAs('student_documents', $filename, 'public');
                $student->nic_copy_path = $path;
                $student->save();
            }
            
            if ($request->hasFile('medical_report')) {
                $file = $request->file('medical_report');
                $filename = time() . '_medical_' . $student->id . '.' . $file->getClientOriginalExtension();
                $path = $file->storeAs('student_documents', $filename, 'public');
                $student->medical_report_path = $path;
                $student->save();
            }
            
            if ($request->hasFile('application_form')) {
                $file = $request->file('application_form');
                $filename = time() . '_application_' . $student->id . '.' . $file->getClientOriginalExtension();
                $path = $file->storeAs('student_documents', $filename, 'public');
                $student->application_form_path = $path;
                $student->save();
            }
            
            // Handle document verification
            if ($request->has('nic_verified')) {
                $student->nic_verified = $request->boolean('nic_verified');
                $student->save();
            }
            
            if ($request->has('medical_verified')) {
                $student->medical_verified = $request->boolean('medical_verified');
                $student->save();
            }
            
            if ($request->has('application_verified')) {
                $student->application_verified = $request->boolean('application_verified');
                $student->save();
                
                // Auto-progress to Step 2 if all documents are verified
                if ($student->nic_verified && $student->medical_verified && $student->application_verified && $student->current_step === 'registration') {
                    $student->current_step = 'written_exam';
                    $student->save();
                }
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
                        $student->written_exam_date = $student->written_exam_date ?? now();
                        
                        // Create exam attempt record if exam_date exists
                        if ($student->exam_scheduled_date) {
                            $attemptNumber = $student->examAttempts()->count() + 1;
                            \App\Models\ExamAttempt::create([
                                'student_id' => $student->id,
                                'exam_date' => $student->exam_scheduled_date,
                                'status' => 'Passed',
                                'attempt_number' => $attemptNumber,
                            ]);
                            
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
            
            // Handle license pick-up
            if ($request->has('license_picked_up')) {
                $student->license_picked_up = $request->boolean('license_picked_up');
                if ($student->license_picked_up && !$student->license_pickup_date) {
                    $student->license_pickup_date = now();
                }
                $student->save();
            }
            
            // Handle archiving
            if ($request->has('is_archived')) {
                $student->is_archived = $request->boolean('is_archived');
                if ($student->is_archived) {
                    $student->archived_at = now();
                } else {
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
            }

            // Get data from request - we handle validation manually for different update types
            $data = $request->all();
            
            // Only update student fields if there's actual data to update (not just special operations)
            $hasRegularFields = $request->hasAny([
                'full_name', 'nic', 'phone', 'email', 'address', 'date_of_birth',
                'license_category', 'package_price', 'admission_date', 'status',
                'medical_date', 'written_exam_date', 'trial_date', 'exam_scheduled_date',
                'license_pickup_date', 'medical_completed', 'application_submitted'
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
                ]);
                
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
