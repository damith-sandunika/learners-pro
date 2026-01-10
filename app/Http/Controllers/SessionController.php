<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSessionRequest;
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

        return Inertia::render('Sessions/Index', [
            'sessions' => $sessions,
            'filters' => $filters,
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
            $request->validate([
                'is_present' => ['required', 'boolean'],
            ]);

            try {
                // Get session and student
                $session = \App\Models\PracticalSession::findOrFail($id);
                $student = $session->student;
                $user = auth()->user();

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
        $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'vehicle_id' => ['required', 'exists:vehicles,id'],
            'instructor_id' => ['nullable', 'exists:users,id'],
            'session_date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'status' => ['nullable', 'string', 'in:Scheduled,Completed,Canceled'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'instructor_notes' => ['nullable', 'string', 'max:1000'],
        ], [
            'student_id.required' => 'Student is required.',
            'student_id.exists' => 'Selected student does not exist or you do not have access.',
            'vehicle_id.required' => 'Vehicle is required.',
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
     * Allows instructors to mark practical tasks as completed during a session.
     * 
     * @param Request $request
     * @param int $id
     * @return RedirectResponse
     */
    public function updateProgress(Request $request, int $id): RedirectResponse
    {
        $user = auth()->user();
        
        // Only instructors can update progress
        if (!$user || !$user->isInstructor()) {
            abort(403, 'Only instructors can update session progress.');
        }

        $request->validate([
            'completed_tasks' => ['nullable', 'array'],
            'completed_tasks.*.task_id' => ['required_with:completed_tasks', 'exists:category_tasks,id'],
            'completed_tasks.*.comment' => ['nullable', 'string', 'max:1000'],
        ], [
            'completed_tasks.*.task_id.required_with' => 'Task ID is required when tasks are provided.',
            'completed_tasks.*.task_id.exists' => 'Selected task does not exist.',
            'completed_tasks.*.comment.max' => 'Comment cannot exceed 1000 characters.',
        ]);

        // Get session and verify ownership
        $session = \App\Models\PracticalSession::findOrFail($id);
        
        if ($session->instructor_id !== $user->id) {
            abort(403, 'You can only update progress for your own sessions.');
        }

        $student = $session->student;
        
        // Get category tasks for reference
        $licenseCategory = $student->getLicenseCategoryModel();
        if (!$licenseCategory) {
            return redirect()
                ->back()
                ->with('error', 'Student license category not found.');
        }
        
        $categoryTasks = $licenseCategory->load('tasks')->tasks->keyBy('id');

        try {
            // Use centralized TaskService for task completion
            $taskService = new \App\Services\TaskService();
            
            // Prepare category tasks for service
            $categoryTasksArray = $categoryTasks->values()->all();
            
            // Process each completed task (if any)
            $completedTasks = $request->completed_tasks ?? [];
            if (!empty($completedTasks)) {
                $taskService->markTasksComplete($student, $completedTasks, $categoryTasksArray);
            }

            // Update session instructor notes
            if ($request->has('session_notes')) {
                $session->instructor_notes = $request->session_notes;
                $session->save();
            }

            // Create logbook entry for this session (only if tasks were completed)
            if (count($completedTasks) > 0) {
                \App\Models\StudentLogbook::create([
                    'student_id' => $student->id,
                    'instructor_id' => $user->id,
                    'skills_covered' => collect($completedTasks)->map(function($taskData) use ($categoryTasks) {
                        return $categoryTasks->get($taskData['task_id'])?->task_name ?? '';
                    })->filter()->toArray(),
                    'rating' => $request->rating ?? 5,
                    'instructor_comments' => $request->session_notes ?? 'Progress updated during session.',
                    'date' => $session->session_date,
                ]);
            }

            // Reload session with updated student tasks to ensure data sync
            $session->refresh();
            $session->load([
                'student.tasks' => function ($query) {
                    $query->with('completedBy:id,name,role')->orderBy('order');
                },
                'student',
            ]);

            return redirect()
                ->back()
                ->with('success', 'Session progress updated successfully.')
                ->with('tasks_updated', true); // Flag to trigger frontend refresh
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
}
