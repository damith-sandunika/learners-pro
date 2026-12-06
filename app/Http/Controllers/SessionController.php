<?php

namespace App\Http\Controllers;

use App\Actions\Sessions\BulkSessionAction;
use App\Actions\Sessions\MarkSessionAttendanceAction;
use App\Actions\Sessions\UpdateSessionProgressAction;
use App\Http\Requests\BulkSessionRequest;
use App\Http\Requests\StoreSessionRequest;
use App\Models\CategoryTask;
use App\Models\ExamTask;
use App\Models\PracticalSession;
use App\Models\Student;
use App\Models\User;
use App\Models\Vehicle;
use App\Services\SessionService;
use App\UserRole;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class SessionController extends Controller
{
    public function __construct(protected SessionService $sessionService) {}

    public function index(Request $request): Response
    {
        $filters = $request->only(['student_id', 'vehicle_id', 'instructor_id', 'status', 'date_from', 'date_to']);

        return Inertia::render('Sessions/Index', array_merge([
            'sessions' => $this->sessionService->getAllSessions($filters, 15),
            'filters' => $filters,
        ], $this->getFormOptions(true)));
    }

    public function create(Request $request): Response
    {
        return Inertia::render('Sessions/Create', array_merge(
            $this->getFormOptions(false),
            ['initialType' => in_array($request->get('type'), ['Theory', 'Practical'], true) ? $request->get('type') : 'Practical']
        ));
    }

    public function theory(Request $request): Response
    {
        $filters = $request->only(['status', 'instructor_id', 'date_from', 'date_to']);
        $sessions = PracticalSession::with(['student:id,full_name,index_number', 'instructor:id,name'])
            ->where('session_type', 'Theory')
            ->when($filters['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->when($filters['instructor_id'] ?? null, fn ($q, $v) => $q->where('instructor_id', $v))
            ->when($filters['date_from'] ?? null, fn ($q, $v) => $q->whereDate('session_date', '>=', $v))
            ->when($filters['date_to'] ?? null, fn ($q, $v) => $q->whereDate('session_date', '<=', $v))
            ->orderByDesc('session_date')
            ->orderBy('start_time')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Sessions/Theory', array_merge([
            'sessions' => $sessions,
            'filters' => $filters,
        ], $this->getFormOptions(true)));
    }

    public function practice(Request $request): Response
    {
        $filters = $request->only(['status', 'vehicle_id', 'instructor_id', 'date_from', 'date_to']);
        $sessions = PracticalSession::with(['student:id,full_name,index_number', 'vehicle:id,vehicle_number,model', 'instructor:id,name'])
            ->where('session_type', 'Practical')
            ->when($filters['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->when($filters['vehicle_id'] ?? null, fn ($q, $v) => $q->where('vehicle_id', $v))
            ->when($filters['instructor_id'] ?? null, fn ($q, $v) => $q->where('instructor_id', $v))
            ->when($filters['date_from'] ?? null, fn ($q, $v) => $q->whereDate('session_date', '>=', $v))
            ->when($filters['date_to'] ?? null, fn ($q, $v) => $q->whereDate('session_date', '<=', $v))
            ->orderByDesc('session_date')
            ->orderBy('start_time')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Sessions/Practice', array_merge([
            'sessions' => $sessions,
            'filters' => $filters,
        ], $this->getFormOptions(true)));
    }

    private function getFormOptions(bool $minimal): array
    {
        $user = auth()->user();
        return [
            'students' => $minimal
                ? Student::orderBy('full_name')->get(['id', 'full_name', 'index_number'])
                : Student::orderBy('full_name')->get(),
            'vehicles' => $minimal
                ? Vehicle::where('is_active', true)->orderBy('vehicle_number')->get(['id', 'vehicle_number', 'model'])
                : Vehicle::where('is_active', true)->orderBy('vehicle_number')->get(),
            'instructors' => User::where('role', UserRole::INSTRUCTOR->value)
                ->when($user && !$user->isSaasAdmin(), fn ($q) => $q->where('branch_id', $user->branch_id))
                ->orderBy('name')
                ->get($minimal ? ['id', 'name'] : ['*']),
            'theoryTasks' => ExamTask::where('is_active', true)->orderBy('order')->get(['id', 'task_name']),
            'practicalTasks' => CategoryTask::select('task_name')->distinct()->orderBy('task_name')->pluck('task_name'),
        ];
    }

    public function store(StoreSessionRequest $request): RedirectResponse
    {
        try {
            $this->sessionService->bookSession($request->validated());
            return redirect()->route('sessions.index')->with('success', 'Session booked successfully.');
        } catch (\Exception $e) {
            Log::error('Session booking failed', ['error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to book session: ' . $e->getMessage());
        }
    }

    public function show(int $id): Response
    {
        return Inertia::render('Sessions/Show', [
            'session' => $this->sessionService->getSessionById($id),
        ]);
    }

    public function update(Request $request, int $id, MarkSessionAttendanceAction $attendanceAction): RedirectResponse
    {
        if ($request->has('is_present')) {
            $user = auth()->user();
            if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner() && !$user->isStaff() && !$user->isInstructor())) {
                abort(403, 'Only Administrators, Staff, and Instructors can mark attendance.');
            }
            $request->validate(['is_present' => ['required', 'boolean']]);

            try {
                $attendanceAction->execute($id, $request->boolean('is_present'));
                return redirect()->back()->with('success', 'Attendance marked successfully.')->with('attendance_updated', true);
            } catch (\Exception $e) {
                Log::error('Attendance update failed', ['session_id' => $id, 'error' => $e->getMessage()]);
                return redirect()->back()->with('error', 'Failed to mark attendance.');
            }
        }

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
            'vehicle_id' => $request->input('session_type') === 'Practical'
                ? ['required', 'exists:vehicles,id']
                : ['nullable', 'exists:vehicles,id'],
        ];
        $request->validate($rules);

        try {
            $session = $this->sessionService->updateSession($id, $request->all());
            return redirect()->route('sessions.show', $session->id)->with('success', 'Session updated successfully.');
        } catch (\Exception $e) {
            Log::error('Session update failed', ['session_id' => $id, 'error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to update session.');
        }
    }

    public function updateProgress(Request $request, int $id, UpdateSessionProgressAction $action): RedirectResponse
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
        ]);

        $session = PracticalSession::findOrFail($id);
        if ($session->instructor_id !== $user->id) {
            abort(403, 'You can only update progress for your own sessions.');
        }

        try {
            $action->execute($request, $session);
            return redirect()->back()->with('success', 'Session progress updated successfully.')->with('tasks_updated', true);
        } catch (\Exception $e) {
            Log::error('Session progress update failed', ['session_id' => $id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to update session progress.');
        }
    }

    public function destroy(int $id): RedirectResponse
    {
        $user = auth()->user();
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner())) {
            abort(403, 'Only Super Admins and Branch Managers can delete sessions.');
        }

        try {
            $this->sessionService->deleteSession($id);
            return redirect()->route('sessions.index')->with('success', 'Session deleted successfully.');
        } catch (\Exception $e) {
            Log::error('Session delete failed', ['session_id' => $id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to delete session.');
        }
    }

    public function storeBulk(BulkSessionRequest $request, BulkSessionAction $bulkAction): RedirectResponse
    {
        try {
            $result = $bulkAction->storeBulk($request);
            if ($result['created'] > 0) {
                $msg = "Successfully booked {$result['created']} session(s).";
                if (!empty($result['errors'])) {
                    $msg .= ' Some sessions could not be booked: ' . implode('; ', $result['errors']);
                }
                return redirect()->route('sessions.index')->with('success', $msg);
            }
            return redirect()->back()->withInput()
                ->withErrors(['bulk_booking' => 'Failed to book any sessions. ' . implode('; ', $result['errors'])])
                ->with('error', 'Failed to book any sessions.');
        } catch (\Exception $e) {
            Log::error('Bulk session store failed', ['error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to book bulk sessions.');
        }
    }

    public function updateBulk(BulkSessionRequest $request, BulkSessionAction $bulkAction): RedirectResponse
    {
        try {
            $bulkAction->updateBulk($request);
            return redirect()->back()->with('success', 'Group sessions updated successfully.');
        } catch (\Exception $e) {
            Log::error('Bulk session update failed', ['error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to update group sessions.');
        }
    }

    public function destroyBulk(Request $request, BulkSessionAction $bulkAction): RedirectResponse
    {
        $user = auth()->user();
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner())) {
            abort(403, 'Unauthorized.');
        }

        $request->validate(['session_ids' => ['required', 'array', 'min:1']]);

        try {
            $bulkAction->destroyBulk($request->session_ids);
            return redirect()->back()->with('success', 'Group deleted successfully.');
        } catch (\Exception $e) {
            Log::error('Bulk session delete failed', ['error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to delete group.');
        }
    }

    public function markBulkAttendance(Request $request, MarkSessionAttendanceAction $attendanceAction): RedirectResponse
    {
        $user = auth()->user();
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner() && !$user->isStaff() && !$user->isInstructor())) {
            abort(403, 'Unauthorized.');
        }

        $validated = $request->validate([
            'session_ids' => ['required', 'array', 'min:1'],
            'session_ids.*' => ['integer'],
            'is_present' => ['required', 'boolean'],
        ]);

        foreach ($validated['session_ids'] as $sessionId) {
            $attendanceAction->execute((int) $sessionId, (bool) $validated['is_present']);
        }

        return redirect()->back()->with('success', 'Group attendance & training logs updated!');
    }
}
