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
                // Use service to update attendance (handles marked_by and attendance_marked_at)
                $this->sessionService->updateSession($id, [
                    'is_present' => $request->is_present,
                ]);

                return redirect()
                    ->back()
                    ->with('success', 'Attendance marked successfully.');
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
     * Remove the specified session.
     * 
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(int $id): RedirectResponse
    {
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
