<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\StudentExamTask;
use App\Models\ExamTask;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

/**
 * Student Exam Task Controller
 * 
 * Handles exam task completion tracking for students.
 * 
 * @package App\Http\Controllers
 */
class StudentExamTaskController extends Controller
{
    /**
     * Store a new exam task completion record.
     * 
     * @param Request $request
     * @param Student $student
     * @return RedirectResponse
     */
    public function store(Request $request, Student $student): RedirectResponse
    {
        $user = auth()->user();
        
        // Only Instructors and Admins can mark exam tasks as done
        if (!$user || (!$user->isInstructor() && !$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'Only Instructors and Admins can mark exam tasks as complete.');
        }

        $request->validate([
            'exam_task_id' => ['required', 'exists:exam_tasks,id'],
            'is_completed' => ['sometimes', 'boolean'],
            'notes' => ['nullable', 'string'],
        ]);

        try {
            $examTask = ExamTask::findOrFail($request->exam_task_id);
            
            // Check if task already exists for this student
            $studentExamTask = StudentExamTask::where('student_id', $student->id)
                ->where('exam_task_id', $examTask->id)
                ->first();

            if ($studentExamTask) {
                // Update existing task
                $studentExamTask->is_completed = $request->boolean('is_completed', true);
                if ($request->boolean('is_completed', true)) {
                    $studentExamTask->completed_at = now();
                    $studentExamTask->completed_by = $user->id;
                } else {
                    $studentExamTask->completed_at = null;
                    $studentExamTask->completed_by = null;
                }
                if ($request->has('notes')) {
                    $studentExamTask->notes = $request->notes;
                }
                $studentExamTask->save();
            } else {
                // Create new task record
                StudentExamTask::create([
                    'student_id' => $student->id,
                    'exam_task_id' => $examTask->id,
                    'is_completed' => $request->boolean('is_completed', true),
                    'completed_at' => $request->boolean('is_completed', true) ? now() : null,
                    'completed_by' => $request->boolean('is_completed', true) ? $user->id : null,
                    'notes' => $request->notes,
                ]);
            }

            return redirect()
                ->back()
                ->with('success', 'Exam task updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to update exam task: ' . $e->getMessage());
        }
    }

    /**
     * Update the specified exam task (mark as done/undone).
     * 
     * @param Request $request
     * @param StudentExamTask $examTask
     * @return RedirectResponse
     */
    public function update(Request $request, StudentExamTask $examTask): RedirectResponse
    {
        $user = auth()->user();
        
        // Only Instructors and Admins can mark exam tasks as done
        if (!$user || (!$user->isInstructor() && !$user->isSuperAdmin() && !$user->isBranchManager())) {
            abort(403, 'Only Instructors and Admins can update exam tasks.');
        }

        $request->validate([
            'is_completed' => ['required', 'boolean'],
            'notes' => ['nullable', 'string'],
        ]);

        try {
            $isCompleted = $request->boolean('is_completed');
            
            $examTask->is_completed = $isCompleted;
            if ($isCompleted) {
                $examTask->completed_at = now();
                $examTask->completed_by = $user->id;
            } else {
                // Allow admins to unmark, but check if instructor is trying to unmark admin completion
                $completedByAdmin = $examTask->completedBy && (
                    $examTask->completedBy->isSuperAdmin() || 
                    $examTask->completedBy->isBranchManager()
                );
                
                if ($completedByAdmin && !$user->isSuperAdmin() && !$user->isBranchManager()) {
                    throw new \Exception('Cannot unmark task completed by an administrator.');
                }
                
                $examTask->completed_at = null;
                $examTask->completed_by = null;
            }
            
            if ($request->has('notes')) {
                $examTask->notes = $request->notes;
            }
            
            $examTask->save();
            
            // Reload with relationships
            $examTask->refresh();
            $examTask->load('completedBy', 'examTask');

            return redirect()
                ->back()
                ->with('success', 'Exam task updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to update exam task: ' . $e->getMessage());
        }
    }
}
