<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\StudentTask;
use App\Services\TaskService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Student Task Controller
 * 
 * Handles task management for students.
 * Admin/Owner can create tasks, Instructors can mark them as done.
 * 
 * @package App\Http\Controllers
 */
class StudentTaskController extends Controller
{
    protected TaskService $taskService;

    public function __construct(TaskService $taskService)
    {
        $this->taskService = $taskService;
    }
    /**
     * Display a listing of tasks for a student.
     * 
     * @param Student $student
     * @return Response
     */
    public function index(Student $student): Response
    {
        $tasks = $student->tasks()->with('completedBy')->orderBy('order')->get();
        
        return Inertia::render('Students/Tasks', [
            'student' => $student,
            'tasks' => $tasks,
        ]);
    }

    /**
     * Store a newly created task.
     * 
     * Admins can create any task.
     * Instructors can only create task records when marking category tasks as complete.
     * 
     * @param Request $request
     * @param Student $student
     * @return RedirectResponse
     */
    public function store(Request $request, Student $student): RedirectResponse
    {
        $user = auth()->user();
        
        if (!$user) {
            abort(403, 'You must be authenticated to perform this action.');
        }
        
        // Strict branch access check: Instructors and Branch Managers can only create tasks for their own branch students
        if (!$user->isSuperAdmin()) {
            if ($student->branch_id !== $user->branch_id) {
                abort(403, 'You do not have access to this student.');
            }
        }

        // Check if this is a task completion (instructor marking a category task as done)
        $isCompletingTask = $request->has('is_completed') && $request->boolean('is_completed');
        
        // Admins can create any task
        // Instructors can only create task records when marking tasks as complete
        // Students cannot create tasks
        $canCreate = $user->isSuperAdmin() || $user->isBranchManager();
        $canComplete = $isCompletingTask && ($user->isInstructor() || $user->isSuperAdmin() || $user->isBranchManager());
        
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
            // If marking as complete, use TaskService to ensure proper audit trail
            if ($isCompletingTask) {
                $taskInfo = [
                    'task_name' => $request->task_name,
                    'description' => $request->description,
                    'order' => $request->order ?? 0,
                    'license_category_id' => $request->license_category_id,
                ];
                
                $this->taskService->markTaskComplete(
                    $student,
                    $taskInfo,
                    $request->instructor_notes
                );
                
                return redirect()
                    ->back()
                    ->with('success', 'Task marked as complete successfully.');
            }
            
            // For creating new tasks (Admins only)
            $maxOrder = $student->tasks()->max('order') ?? 0;
            
            StudentTask::create([
                'student_id' => $student->id,
                'license_category_id' => $request->license_category_id,
                'task_name' => $request->task_name,
                'description' => $request->description,
                'order' => $request->order ?? ($maxOrder + 1),
            ]);

            return redirect()
                ->back()
                ->with('success', 'Task created successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to create task: ' . $e->getMessage());
        }
    }

    /**
     * Update the specified task (mark as done/undone).
     * 
     * @param Request $request
     * @param StudentTask $task
     * @return RedirectResponse
     */
    public function update(Request $request, StudentTask $task): RedirectResponse
    {
        $user = auth()->user();
        
        // Only Instructors and Admins can mark tasks as done
        if (!$user || (!$user->isInstructor() && !$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'Only Instructors and Admins can update tasks.');
        }
        
        // Strict branch access check: Instructors and Branch Managers can only update tasks for their own branch students
        if (!$user->isSuperAdmin()) {
            $student = $task->student;
            if ($student->branch_id !== $user->branch_id) {
                abort(403, 'You do not have access to this student.');
            }
        }

        $request->validate([
            'is_completed' => ['required', 'boolean'],
            'instructor_notes' => ['nullable', 'string'],
        ]);

        try {
            $isCompleted = $request->boolean('is_completed');
            
            if ($isCompleted) {
                // Mark as complete using centralized service
                $taskInfo = [
                    'task_name' => $task->task_name,
                    'description' => $task->description,
                    'order' => $task->order,
                    'license_category_id' => $task->license_category_id,
                ];
                
                // Admins can override existing completions
                $forceOverride = $user->isSuperAdmin() || $user->isBranchManager();
                
                $this->taskService->markTaskComplete(
                    $task->student,
                    $taskInfo,
                    $request->instructor_notes,
                    $forceOverride
                );
            } else {
                // Unmark as complete using centralized service
                $forceOverride = $user->isSuperAdmin() || $user->isBranchManager();
                $this->taskService->unmarkTaskComplete($task, $forceOverride);
                
                // Update notes if provided
                if ($request->has('instructor_notes')) {
                    $task->instructor_notes = $request->instructor_notes;
                    $task->save();
                }
            }

            // Reload task with relationships
            $task->refresh();
            $task->load('completedBy');

            return redirect()
                ->back()
                ->with('success', 'Task updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to update task: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified task.
     * 
     * @param StudentTask $task
     * @return RedirectResponse
     */
    public function destroy(StudentTask $task): RedirectResponse
    {
        $user = auth()->user();
        
        // Only Admin/Owner can delete tasks
        if (!$user || (!$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'Only Admins can delete tasks.');
        }

        try {
            $task->delete();

            return redirect()
                ->back()
                ->with('success', 'Task deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete task: ' . $e->getMessage());
        }
    }
}
