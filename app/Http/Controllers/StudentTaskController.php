<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\StudentTask;
use App\Services\TaskService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class StudentTaskController extends Controller
{
    public function __construct(protected TaskService $taskService) {}

    public function index(Student $student): Response
    {
        return Inertia::render('Students/Tasks', [
            'student' => $student,
            'tasks' => $student->tasks()->with('completedBy')->orderBy('order')->get(),
        ]);
    }

    public function store(Request $request, Student $student): RedirectResponse
    {
        $user = auth()->user();
        if (!$user) {
            abort(403, 'You must be authenticated to perform this action.');
        }
        if (!$user->isSaasAdmin() && $student->branch_id !== $user->branch_id) {
            abort(403, 'You do not have access to this student.');
        }

        $isCompleting = $request->boolean('is_completed');
        $canCreate = $user->isSaasAdmin() || $user->isManager() || $user->isOwner();
        $canComplete = $isCompleting && ($user->isInstructor() || $canCreate);

        if (!$canCreate && !$canComplete) {
            abort(403, 'Only Admins can create tasks. Only Instructors and Admins can mark tasks as complete.');
        }

        $request->validate([
            'task_name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'order' => ['nullable', 'integer', 'min:0'],
            'license_category_id' => ['required', 'exists:license_categories,id'],
            'is_completed' => ['sometimes', 'boolean'],
            'instructor_notes' => ['nullable', 'string'],
        ]);

        try {
            if ($isCompleting) {
                $this->taskService->markTaskComplete($student, [
                    'task_name' => $request->task_name,
                    'description' => $request->description,
                    'order' => $request->order ?? 0,
                    'license_category_id' => $request->license_category_id,
                ], $request->instructor_notes);

                return redirect()->back()->with('success', 'Task marked as complete successfully.');
            }

            $maxOrder = $student->tasks()->max('order') ?? 0;
            StudentTask::create([
                'student_id' => $student->id,
                'license_category_id' => $request->license_category_id,
                'task_name' => $request->task_name,
                'description' => $request->description,
                'order' => $request->order ?? ($maxOrder + 1),
            ]);

            return redirect()->back()->with('success', 'Task created successfully.');
        } catch (\Exception $e) {
            Log::error('Student task store failed', ['student_id' => $student->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to create task.');
        }
    }

    public function update(Request $request, StudentTask $task): RedirectResponse
    {
        $user = auth()->user();
        if (!$user || (!$user->isInstructor() && !$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner())) {
            abort(403, 'Only Instructors and Admins can update tasks.');
        }

        if (!$user->isSaasAdmin() && $task->student?->branch_id !== $user->branch_id) {
            abort(403, 'You do not have access to this student.');
        }

        $request->validate([
            'is_completed' => ['required', 'boolean'],
            'instructor_notes' => ['nullable', 'string'],
        ]);

        try {
            $forceOverride = $user->isSaasAdmin() || $user->isManager() || $user->isOwner();

            if ($request->boolean('is_completed')) {
                $this->taskService->markTaskComplete($task->student, [
                    'task_name' => $task->task_name,
                    'description' => $task->description,
                    'order' => $task->order,
                    'license_category_id' => $task->license_category_id,
                ], $request->instructor_notes, $forceOverride);
            } else {
                $this->taskService->unmarkTaskComplete($task, $forceOverride);
                if ($request->has('instructor_notes')) {
                    $task->instructor_notes = $request->instructor_notes;
                    $task->save();
                }
            }

            return redirect()->back()->with('success', 'Task updated successfully.');
        } catch (\Exception $e) {
            Log::error('Student task update failed', ['task_id' => $task->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to update task.');
        }
    }

    public function destroy(StudentTask $task): RedirectResponse
    {
        $user = auth()->user();
        if (!$user || (!$user->isSaasAdmin() && !$user->isManager() && !$user->isOwner())) {
            abort(403, 'Only Admins can delete tasks.');
        }

        try {
            $task->delete();
            return redirect()->back()->with('success', 'Task deleted successfully.');
        } catch (\Exception $e) {
            Log::error('Student task delete failed', ['task_id' => $task->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to delete task.');
        }
    }
}
