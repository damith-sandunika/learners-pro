<?php

namespace App\Actions\Sessions;

use App\Models\PracticalSession;
use App\Models\StudentExamTaskCompletion;
use App\Models\StudentLogbook;
use App\Services\TaskService;
use Illuminate\Http\Request;

class UpdateSessionProgressAction
{
    public function execute(Request $request, PracticalSession $session): void
    {
        $user = auth()->user();
        $student = $session->student;
        $isTheory = strtolower((string) ($session->session_type ?? 'practical')) === 'theory';

        $completedExamTasks = $request->completed_exam_tasks ?? [];
        $completedTasks = $request->completed_tasks ?? [];

        if (!empty($completedExamTasks) && $isTheory) {
            foreach ($completedExamTasks as $item) {
                $examTaskId = $item['exam_task_id'] ?? null;
                if (!$examTaskId) {
                    continue;
                }
                StudentExamTaskCompletion::updateOrCreate(
                    ['student_id' => $student->id, 'exam_task_id' => $examTaskId],
                    [
                        'date' => $session->session_date,
                        'start_time' => $session->start_time,
                        'end_time' => $session->end_time,
                        'instructor_id' => $user->id,
                        'notes' => $item['comment'] ?? null,
                    ]
                );
            }
        }

        if (!empty($completedTasks) && !$isTheory) {
            $student->load('licenseCategories.tasks');
            $allCategoryTasks = collect();
            foreach ($student->licenseCategories as $category) {
                foreach ($category->tasks as $task) {
                    $allCategoryTasks->put($task->id, $task);
                }
            }

            app(TaskService::class)->markTasksComplete($student, $completedTasks, $allCategoryTasks->values()->all());

            $skillsCovered = collect($completedTasks)
                ->map(fn ($t) => $allCategoryTasks->get($t['task_id'])?->task_name ?? '')
                ->filter()
                ->values()
                ->all();

            StudentLogbook::create([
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
    }
}
