<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSessionRequest;
use App\Models\StudentExamTaskCompletion;
use App\Services\SessionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Session Controller
 * 
 * Handles all practical session-related HTTP requests.
 * Uses SessionService for business logic.
 * All operations are automatically scoped to user's branch via Global Scope.
 * 
 * @package App\Http\Controllers
 */
class SessionController extends Controller
{
    /**
     * Session Service instance.
     * 
     * @var SessionService
     */
    protected SessionService $sessionService;

    /**
     * Constructor.
     * 
     * @param SessionService $sessionService
     */
    public function __construct(SessionService $sessionService)
    {
        $this->sessionService = $sessionService;
    }

    /**
     * Display a listing of sessions.
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $filters = [
            'student_id' => $request->get('student_id'),
            'vehicle_id' => $request->get('vehicle_id'),
            'instructor_id' => $request->get('instructor_id'),
            'status' => $request->get('status'),
            'date_from' => $request->get('date_from'),
            'date_to' => $request->get('date_to'),
        ];

        $sessions = $this->sessionService->getAllSessions($filters, 15);

        // Get students, vehicles, and instructors for bulk booking modal
        $students = \App\Models\Student::orderBy('full_name')->get(['id', 'full_name', 'index_number']);
        $vehicles = \App\Models\Vehicle::where('is_active', true)->orderBy('vehicle_number')->get(['id', 'vehicle_number', 'model']);
        $instructors = \App\Models\User::where('role', \App\UserRole::INSTRUCTOR->value)
            ->where(function ($query) {
                $user = auth()->user();
                if (!$user->isSuperAdmin()) {
                    $query->where('branch_id', $user->branch_id);
                }
            })
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Sessions/Index', [
            'sessions' => $sessions,
            'filters' => $filters,
            'students' => $students,
            'vehicles' => $vehicles,
            'instructors' => $instructors,
        ]);
    }

    /**
     * Show the form for creating a new session.
     * 
     * @return Response
     */
    public function create(): Response
    {
        // Get students, vehicles, and instructors for the dropdowns
        // Global Scope automatically filters by branch_id
        $students = \App\Models\Student::orderBy('full_name')->get();
        $vehicles = \App\Models\Vehicle::where('is_active', true)->orderBy('vehicle_number')->get();
        $instructors = \App\Models\User::where('role', \App\UserRole::INSTRUCTOR->value)
            ->where(function ($query) {
                $user = auth()->user();
                if (!$user->isSuperAdmin()) {
                    $query->where('branch_id', $user->branch_id);
                }
            })
            ->orderBy('name')
            ->get();

        return Inertia::render('Sessions/Create', [
            'students' => $students,
            'vehicles' => $vehicles,
            'instructors' => $instructors,
        ]);
    }

    /**
     * Store a newly created session.
     * 
     * Uses database transaction to ensure data integrity.
     * 
     * @param StoreSessionRequest $request
     * @return RedirectResponse
     */
    public function store(StoreSessionRequest $request): RedirectResponse
    {
        try {
            $session = $this->sessionService->bookSession($request->validated());

            return redirect()
                ->route('sessions.index')
                ->with('success', 'Session booked successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to book session: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified session.
     * 
     * @param int $id
     * @return Response
     */
    public function show(int $id): Response
    {
        $session = $this->sessionService->getSessionById($id);

        return Inertia::render('Sessions/Show', [
            'session' => $session,
        ]);
    }

    /**
     * Update the specified session.
     * 
     * Handles both full updates and partial updates (e.g., attendance marking).
     * 
     * @param Request $request
     * @param int $id
     * @return RedirectResponse
     */
    public function update(Request $request, int $id): RedirectResponse
    {
        // If it's an attendance update, use simpler validation
        if ($request->has('is_present')) {
            $user = auth()->user();
            
            // Only Admin and Instructor can mark attendance
            if (!$user || (!$user->isSuperAdmin() && !$user->isBranchManager() && !$user->isInstructor())) {
                abort(403, 'Only Administrators and Instructors can mark attendance.');
            }

            $request->validate([
                'is_present' => ['required', 'boolean'],
            ]);

            try {
                // Get session and student
                $session = \App\Models\PracticalSession::findOrFail($id);
                $student = $session->student;

                // Use service to update attendance (handles marked_by and attendance_marked_at)
                $this->sessionService->updateSession($id, [
                    'is_present' => $request->is_present,
                ]);

                // If marking as Present, create/update a logbook entry
                // This ensures attendance appears in "Practical Session Logs" across all views
                if ($request->boolean('is_present')) {
                    // Check if logbook entry already exists for this session date
                    // Match by student, session date, and if instructor matches (or create new)
                    $existingLogbook = \App\Models\StudentLogbook::where('student_id', $student->id)
                        ->whereDate('date', $session->session_date)
                        ->first();

                    if (!$existingLogbook) {
                        // Create logbook entry for attendance
                        // Use the session's instructor_id if available, otherwise use the user marking attendance
                        \App\Models\StudentLogbook::create([
                            'student_id' => $student->id,
                            'instructor_id' => $session->instructor_id ?? $user->id,
                            'skills_covered' => [],
                            'rating' => 5,
                            'instructor_comments' => 'Session attended. Attendance marked as Present by ' . ($user->name ?? 'Admin') . '.',
                            'date' => $session->session_date,
                        ]);
                    } else {
                        // Update existing logbook entry to reflect attendance
                        // Preserve original instructor_id if entry was created by instructor
                        $existingLogbook->instructor_comments = ($existingLogbook->instructor_comments ? $existingLogbook->instructor_comments . "\n\n" : '') . 
                            now()->format('Y-m-d H:i') . ': Session attended. Attendance marked as Present by ' . ($user->name ?? 'Admin') . '.';
                        $existingLogbook->save();
                    }
                }

                return redirect()
                    ->back()
                    ->with('success', 'Attendance marked successfully.')
                    ->with('attendance_updated', true); // Flag to trigger frontend refresh
            } catch (\Exception $e) {
                return redirect()
                    ->back()
                    ->with('error', 'Failed to mark attendance: ' . $e->getMessage());
            }
        }

        // Full update validation
        $rules = [
            'student_id' => ['required', 'exists:students,id'],
            'instructor_id' => ['nullable', 'exists:users,id'],
            'session_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'session_type' => ['nullable', 'string', 'in:Theory,Practical'],
            'status' => ['nullable', 'string', 'in:Scheduled,Completed,Canceled'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'instructor_notes' => ['nullable', 'string', 'max:1000'],
        ];

        // Vehicle validation depends on session_type
        $sessionType = $request->input('session_type');
        if ($sessionType === 'Practical') {
            $rules['vehicle_id'] = ['required', 'exists:vehicles,id'];
        } else {
            $rules['vehicle_id'] = ['nullable', 'exists:vehicles,id'];
        }

        $request->validate($rules, [
            'student_id.required' => 'Student is required.',
            'student_id.exists' => 'Selected student does not exist or you do not have access.',
            'session_type.in' => 'Session type must be either Theory or Practical.',
            'vehicle_id.required' => 'Vehicle is required for Practical sessions.',
            'vehicle_id.exists' => 'Selected vehicle does not exist or you do not have access.',
            'instructor_id.exists' => 'Selected instructor does not exist.',
            'session_date.required' => 'Session date is required.',
            'session_date.date' => 'Invalid session date format.',
            'start_time.required' => 'Start time is required.',
            'start_time.date_format' => 'Start time format is invalid. Use HH:MM format.',
            'end_time.required' => 'End time is required.',
            'end_time.date_format' => 'End time format is invalid. Use HH:MM format.',
            'end_time.after' => 'End time must be after start time.',
            'status.in' => 'Invalid status. Must be Scheduled, Completed, or Canceled.',
            'notes.max' => 'Notes cannot exceed 1000 characters.',
            'instructor_notes.max' => 'Instructor notes cannot exceed 1000 characters.',
        ]);

        try {
            $session = $this->sessionService->updateSession($id, $request->all());

            return redirect()
                ->route('sessions.show', $session->id)
                ->with('success', 'Session updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update session: ' . $e->getMessage());
        }
    }

    /**
     * Update session progress (mark tasks as done).
     *
     * - Theory sessions: create/update student_exam_task_completions (exam_task_id, instructor, date).
     * - Practical sessions: mark category tasks complete via TaskService, create logbook entry.
     *
     * @param Request $request
     * @param int $id
     * @return RedirectResponse
     */
    public function updateProgress(Request $request, int $id): RedirectResponse
    {
        $user = auth()->user();

        if (!$user || !$user->isInstructor()) {
            abort(403, 'Only instructors can update session progress.');
        }

        $request->validate([
            'completed_tasks' => ['nullable', 'array'],
            'completed_tasks.*.task_id' => ['required_with:completed_tasks', 'exists:category_tasks,id'],
            'completed_tasks.*.license_category_id' => ['required_with:completed_tasks', 'exists:license_categories,id'],
            'completed_tasks.*.comment' => ['nullable', 'string', 'max:1000'],
            'completed_exam_tasks' => ['nullable', 'array'],
            'completed_exam_tasks.*.exam_task_id' => ['required_with:completed_exam_tasks', 'exists:exam_tasks,id'],
            'completed_exam_tasks.*.comment' => ['nullable', 'string', 'max:1000'],
        ], [
            'completed_tasks.*.task_id.required_with' => 'Task ID is required when tasks are provided.',
            'completed_tasks.*.task_id.exists' => 'Selected task does not exist.',
            'completed_tasks.*.license_category_id.required_with' => 'License category ID is required when tasks are provided.',
            'completed_tasks.*.license_category_id.exists' => 'Selected license category does not exist.',
            'completed_tasks.*.comment.max' => 'Comment cannot exceed 1000 characters.',
            'completed_exam_tasks.*.exam_task_id.required_with' => 'Exam task ID is required.',
            'completed_exam_tasks.*.exam_task_id.exists' => 'Selected exam task does not exist.',
            'completed_exam_tasks.*.comment.max' => 'Comment cannot exceed 1000 characters.',
        ]);

        $session = \App\Models\PracticalSession::findOrFail($id);

        if ($session->instructor_id !== $user->id) {
            abort(403, 'You can only update progress for your own sessions.');
        }

        $student = $session->student;
        $sessionType = strtolower((string) ($session->session_type ?? 'practical'));
        $isTheory = $sessionType === 'theory';

        try {
            $completedExamTasks = $request->completed_exam_tasks ?? [];
            $completedTasks = $request->completed_tasks ?? [];

            if (!empty($completedExamTasks) && $isTheory) {
                foreach ($completedExamTasks as $item) {
                    $examTaskId = $item['exam_task_id'] ?? null;
                    $notes = $item['comment'] ?? null;
                    if (!$examTaskId) {
                        continue;
                    }
                    StudentExamTaskCompletion::updateOrCreate(
                        [
                            'student_id' => $student->id,
                            'exam_task_id' => $examTaskId,
                        ],
                        [
                            'date' => $session->session_date,
                            'start_time' => $session->start_time,
                            'end_time' => $session->end_time,
                            'instructor_id' => $user->id,
                            'notes' => $notes,
                        ]
                    );
                }
            }

            if (!empty($completedTasks) && !$isTheory) {
                // Load all license categories with tasks for the student
                $student->load('licenseCategories');
                $allCategoryTasks = collect();
                foreach ($student->licenseCategories as $category) {
                    $category->load('tasks');
                    foreach ($category->tasks as $task) {
                        $allCategoryTasks->put($task->id, $task);
                    }
                }
                
                // Build category tasks array for TaskService
                $categoryTasksArray = $allCategoryTasks->values()->all();
                $taskService = new \App\Services\TaskService();
                $taskService->markTasksComplete($student, $completedTasks, $categoryTasksArray);

                // Build skills covered list from completed tasks
                $skillsCovered = collect($completedTasks)->map(function ($taskData) use ($allCategoryTasks) {
                    return $allCategoryTasks->get($taskData['task_id'])?->task_name ?? '';
                })->filter()->values()->all();

                \App\Models\StudentLogbook::create([
                    'student_id' => $student->id,
                    'instructor_id' => $user->id,
                    'skills_covered' => $skillsCovered,
                    'rating' => $request->rating ?? 5,
                    'instructor_comments' => $request->session_notes ?? 'Progress updated during session.',
                    'date' => $session->session_date,
                ]);
            }

            if ($request->has('session_notes')) {
                $session->instructor_notes = $request->session_notes;
                $session->save();
            }

            $session->refresh();
            $session->load([
                'student.tasks' => fn ($q) => $q->with('completedBy:id,name,role')->orderBy('order'),
                'student',
                'student.examTaskCompletions.instructor',
            ]);

            return redirect()
                ->back()
                ->with('success', 'Session progress updated successfully.')
                ->with('tasks_updated', true);
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to update session progress: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified session.
     * 
     * Only super_admin or branch_manager can delete sessions.
     * 
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(int $id): RedirectResponse
    {
        $user = auth()->user();
        
        // Authorization: Only super_admin or branch_manager can delete sessions
        if (!$user || (!$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'Only Super Admins and Branch Managers can delete sessions.');
        }

        try {
            $this->sessionService->deleteSession($id);

            return redirect()
                ->route('sessions.index')
                ->with('success', 'Session deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete session: ' . $e->getMessage());
        }
    }

    /**
     * Store bulk sessions (class/group booking).
     * 
     * Creates multiple sessions with the same details for different students.
     * 
     * @param Request $request
     * @return RedirectResponse
     */
    public function storeBulk(Request $request): RedirectResponse
    {
        $user = auth()->user();
        
        // Only Admin and Instructor can create bulk sessions
        if (!$user || (!$user->isSuperAdmin() && !$user->isBranchManager() && !$user->isInstructor())) {
            abort(403, 'Only Administrators and Instructors can book bulk sessions.');
        }

        $rules = [
            'session_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'instructor_id' => ['nullable', 'exists:users,id'],
            'session_type' => ['required', 'string', 'in:Theory,Practical'],
            'student_ids' => ['required', 'array', 'min:1'],
            'student_ids.*' => ['required', 'exists:students,id'],
        ];

        // Vehicle is required only for Practical sessions
        if ($request->input('session_type') === 'Practical') {
            $rules['vehicle_id'] = ['required', 'exists:vehicles,id'];
        } else {
            $rules['vehicle_id'] = ['nullable', 'exists:vehicles,id'];
        }

        $request->validate($rules, [
            'session_date.required' => 'Session date is required.',
            'start_time.required' => 'Start time is required.',
            'end_time.required' => 'End time is required.',
            'end_time.after' => 'End time must be after start time.',
            'session_type.required' => 'Session type is required.',
            'session_type.in' => 'Session type must be either Theory or Practical.',
            'vehicle_id.required' => 'Vehicle is required for Practical sessions.',
            'student_ids.required' => 'At least one student must be selected.',
            'student_ids.min' => 'At least one student must be selected.',
        ]);

        try {
            // Use a single transaction for all bulk bookings
            return \Illuminate\Support\Facades\DB::transaction(function () use ($request, $user) {
                $createdCount = 0;
                $errors = [];
                $studentIds = $request->student_ids ?? [];

                // Validate at least one student is selected
                if (empty($studentIds) || !is_array($studentIds)) {
                    return redirect()
                        ->back()
                        ->withInput()
                        ->withErrors(['student_ids' => 'At least one student must be selected.']);
                }

                foreach ($studentIds as $studentId) {
                    try {
                        $sessionData = [
                            'student_id' => $studentId,
                            'instructor_id' => $request->instructor_id ?: null,
                            'session_date' => $request->session_date,
                            'start_time' => $request->start_time,
                            'end_time' => $request->end_time,
                            'session_type' => $request->session_type,
                            'status' => 'Scheduled',
                            'notes' => 'Bulk session booking',
                        ];

                        // Only include vehicle_id for Practical sessions
                        if ($request->session_type === 'Practical') {
                            if (!$request->vehicle_id) {
                                throw new \Exception('Vehicle is required for Practical sessions.');
                            }
                            $sessionData['vehicle_id'] = $request->vehicle_id;
                        } else {
                            // Theory sessions don't require a vehicle
                            $sessionData['vehicle_id'] = null;
                        }

                        // Book session using service (which handles branch assignment)
                        $this->sessionService->bookSession($sessionData);
                        $createdCount++;
                    } catch (\Exception $e) {
                        // Get student name for better error message
                        $student = \App\Models\Student::find($studentId);
                        $studentName = $student ? $student->full_name : "ID {$studentId}";
                        $errors[] = "{$studentName}: " . $e->getMessage();
                    }
                }

                if ($createdCount > 0) {
                    $message = "Successfully booked {$createdCount} session(s).";
                    if (count($errors) > 0) {
                        $message .= " Some sessions could not be booked: " . implode('; ', $errors);
                    }

                    return redirect()
                        ->route('sessions.index')
                        ->with('success', $message);
                } else {
                    // All bookings failed
                    return redirect()
                        ->back()
                        ->withInput()
                        ->withErrors([
                            'bulk_booking' => 'Failed to book any sessions. ' . implode('; ', $errors)
                        ])
                        ->with('error', 'Failed to book any sessions. Please check the errors below.');
                }
            });
        } catch (\Illuminate\Validation\ValidationException $e) {
            // Re-throw validation exceptions to let Laravel handle them
            throw $e;
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->withErrors(['bulk_booking' => $e->getMessage()])
                ->with('error', 'Failed to book bulk sessions: ' . $e->getMessage());
        }
    }
}
