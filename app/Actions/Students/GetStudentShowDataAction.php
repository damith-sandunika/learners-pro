<?php

namespace App\Actions\Students;

use App\Models\ChangeLog;
use App\Models\ExamTask;
use App\Models\Student;

class GetStudentShowDataAction
{
    /**
     * Prepare all data required for the student profile view.
     *
     * @return array<string, mixed>
     */
    public function execute(Student $student): array
    {
        $student->load([
            'documents' => fn ($q) => $q->orderBy('uploaded_at', 'desc'),
            'logbooks' => fn ($q) => $q->with('instructor:id,name,role')->orderBy('date', 'desc')->orderBy('created_at', 'desc'),
            'practicalSessions' => fn ($q) => $q->with([
                'vehicle:id,vehicle_number,model',
                'instructor:id,name,role',
                'markedBy:id,name,role',
            ])->orderBy('session_date', 'desc'),
            'payments' => fn ($q) => $q->orderBy('payment_date', 'desc'),
            'tasks' => fn ($q) => $q->with('completedBy:id,name,role')->orderBy('order'),
            'examAttempts' => fn ($q) => $q->orderBy('attempt_number', 'desc'),
            'examTaskCompletions' => fn ($q) => $q->with(['examTask', 'instructor'])->orderBy('date', 'desc')->orderBy('start_time', 'desc'),
            'taskCompletions' => fn ($q) => $q->with(['studentTask', 'vehicle', 'instructor'])->orderBy('date', 'desc')->orderBy('start_time', 'desc'),
            'examTasks' => fn ($q) => $q->with(['examTask', 'completedBy'])->orderBy('exam_task_id'),
            'licenseCategories',
            'branch',
        ]);

        $plainPassword = null;
        if (auth()->check() && (auth()->user()->isAdmin() || auth()->user()->isSaasAdmin())) {
            $plainPassword = $student->plain_password;
        }

        $categoriesWithTasks = $this->buildCategoriesWithTasks($student);
        $examTasks = $this->buildExamTasks($student);
        $this->appendCompletedByFlags($student);

        $licenseCategory = $student->getLicenseCategoryModel();
        $categoryTasks = $licenseCategory ? $licenseCategory->load('tasks')->tasks : collect([]);

        $resultLogs = ChangeLog::withoutGlobalScopes()
            ->where('record_id', $student->id)
            ->whereIn('module', ['exam_results', 'trial_results'])
            ->with('user:id,name')
            ->latest()
            ->get();

        return [
            'student' => $student,
            'plainPassword' => $plainPassword,
            'categoryTasks' => $categoryTasks,
            'categoriesWithTasks' => $categoriesWithTasks,
            'examTasks' => $examTasks,
            'resultLogs' => $resultLogs,
        ];
    }

    private function buildCategoriesWithTasks(Student $student)
    {
        return $student->licenseCategories()->with('tasks')->get()->map(function ($category) use ($student) {
            $tasksWithStatus = $category->tasks->map(function ($categoryTask) use ($student, $category) {
                $studentTask = $student->tasks->first(
                    fn ($st) => $st->task_name === $categoryTask->task_name && $st->license_category_id == $category->id
                );

                if (!$studentTask) {
                    return (object) [
                        'id' => 'cat_' . $categoryTask->id,
                        'task_name' => $categoryTask->task_name,
                        'description' => $categoryTask->description,
                        'order' => $categoryTask->order,
                        'is_completed' => false,
                        'completed_at' => null,
                        'completed_by' => null,
                        'instructor_notes' => null,
                        'category_id' => $category->id,
                    ];
                }

                $taskArray = $studentTask->toArray();
                $taskArray['category_id'] = $category->id;
                $taskArray['license_category_id'] ??= $category->id;
                $taskArray['completed_by'] = ($taskArray['is_completed'] && $studentTask->completedBy)
                    ? [
                        'id' => $studentTask->completedBy->id,
                        'name' => $studentTask->completedBy->name,
                        'role' => $studentTask->completedBy->role,
                    ]
                    : null;

                return (object) $taskArray;
            })->sortBy('order')->values();

            return [
                'id' => $category->id,
                'letter' => $category->letter,
                'name' => $category->name,
                'description' => $category->description,
                'pivot' => $category->pivot,
                'tasks' => $tasksWithStatus,
            ];
        });
    }

    private function buildExamTasks(Student $student)
    {
        return ExamTask::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get()
            ->map(function ($examTask) use ($student) {
                $studentExamTask = $student->examTasks->firstWhere('exam_task_id', $examTask->id);
                $latestCompletion = $student->examTaskCompletions
                    ->first(fn ($c) => (int) $c->exam_task_id === (int) $examTask->id);

                $fromTask = $studentExamTask && $studentExamTask->is_completed;
                $fromCompletion = $latestCompletion !== null;

                $completedAt = null;
                $completedBy = null;
                if ($fromTask && $studentExamTask->completedBy) {
                    $completedAt = $studentExamTask->completed_at;
                    $completedBy = [
                        'id' => $studentExamTask->completedBy->id,
                        'name' => $studentExamTask->completedBy->name,
                        'role' => $studentExamTask->completedBy->role,
                        'is_saas_admin' => $studentExamTask->completedBy->isSaasAdmin(),
                        'is_manager' => $studentExamTask->completedBy->isManager(),
                    ];
                } elseif ($fromCompletion && $latestCompletion->instructor) {
                    $completedAt = $latestCompletion->date;
                    $completedBy = [
                        'id' => $latestCompletion->instructor->id,
                        'name' => $latestCompletion->instructor->name,
                        'role' => 'instructor',
                        'is_saas_admin' => false,
                        'is_manager' => false,
                    ];
                }

                return [
                    'id' => $examTask->id,
                    'task_name' => $examTask->task_name,
                    'description' => $examTask->description,
                    'order' => $examTask->order,
                    'is_completed' => $fromTask || $fromCompletion,
                    'completed_at' => $completedAt,
                    'completed_by' => $completedBy,
                    'notes' => $studentExamTask?->notes ?? $latestCompletion?->notes,
                    'student_exam_task_id' => $studentExamTask?->id,
                ];
            });
    }

    private function appendCompletedByFlags(Student $student): void
    {
        $student->tasks->transform(function ($task) {
            if ($task->completedBy) {
                $task->completedBy->is_saas_admin = $task->completedBy->isSaasAdmin();
                $task->completedBy->is_manager = $task->completedBy->isManager();
                $task->completedBy->is_instructor = $task->completedBy->isInstructor();
            }
            return $task;
        });
    }
}
