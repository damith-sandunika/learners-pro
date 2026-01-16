<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\StudentExamTaskCompletion;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StudentExamTaskCompletionController extends Controller
{
    /**
     * Store a new exam task completion.
     * 
     * @param Request $request
     * @param Student $student
     * @return RedirectResponse
     */
    public function store(Request $request, Student $student): RedirectResponse
    {
        $request->validate([
            'exam_task_id' => ['required', 'exists:exam_tasks,id'],
            'date' => ['required', 'date'],
            'start_time' => ['required'],
            'end_time' => ['required'],
            'instructor_id' => ['nullable', 'exists:users,id'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        try {
            StudentExamTaskCompletion::create([
                'student_id' => $student->id,
                'exam_task_id' => $request->exam_task_id,
                'date' => $request->date,
                'start_time' => $request->start_time,
                'end_time' => $request->end_time,
                'instructor_id' => $request->instructor_id ?? auth()->id(),
                'notes' => $request->notes,
            ]);

            return redirect()
                ->back()
                ->with('success', 'Exam task completion recorded successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to record exam task completion: ' . $e->getMessage());
        }
    }

    /**
     * Delete an exam task completion.
     * 
     * @param StudentExamTaskCompletion $completion
     * @return RedirectResponse
     */
    public function destroy(StudentExamTaskCompletion $completion): RedirectResponse
    {
        try {
            $completion->delete();

            return redirect()
                ->back()
                ->with('success', 'Exam task completion deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete exam task completion: ' . $e->getMessage());
        }
    }
}
