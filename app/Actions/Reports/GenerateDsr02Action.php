<?php

namespace App\Actions\Reports;

use App\Models\ExamTask;
use App\Models\Student;

class GenerateDsr02Action
{
    public function execute(?string $indexNumber, ?string $nic, bool $preview = false): array
    {
        $user = auth()->user();
        if (!$indexNumber && !$nic) {
            return $this->emptyResult();
        }

        $query = Student::query();
        if ($user && !$user->isSaasAdmin() && !$user->isOwner()) {
            $query->where('branch_id', $user->branch_id);
        }

        if ($indexNumber) {
            $query->where('index_number', $indexNumber);
        } else {
            $query->where('nic', $nic);
        }

        $student = $query->with([
            'examTaskCompletions' => fn ($q) => $q->with(['examTask', 'instructor:id,name'])->orderBy('date', 'asc')->orderBy('start_time', 'asc'),
            'tasks.completedBy:id,name',
            'taskCompletions.studentTask:id,student_id,license_category_id,task_name',
            'taskCompletions.vehicle:id,vehicle_number,license_category,model',
            'taskCompletions.instructor:id,name',
            'licenseCategories.tasks' => fn ($q) => $q->orderBy('order')->orderBy('id'),
            'branch',
            'user:id,name',
        ])->first();

        if (!$student) {
            return $this->emptyResult();
        }

        $examTasksWithData = ExamTask::where('is_active', true)
            ->orderBy('order')
            ->orderBy('id')
            ->get()
            ->map(function ($examTask) use ($student) {
                $completion = $student->examTaskCompletions->where('exam_task_id', $examTask->id)->first();
                return [
                    'task_name' => $examTask->task_name,
                    'date' => $completion ? $completion->date->format('Y-m-d') : '',
                    'start_time' => $completion->start_time ?? '',
                    'end_time' => $completion->end_time ?? '',
                    'instructor_name' => $completion->instructor->name ?? '',
                ];
            });

        if ($preview) {
            return [
                'student' => [
                    'index_number' => $student->index_number,
                    'full_name' => $student->full_name,
                    'nic' => $student->nic,
                ],
                'examTaskCompletions' => $examTasksWithData->take(15),
                'generated_at' => now(),
            ];
        }

        return [
            'student' => $student,
            'examTaskCompletions' => $examTasksWithData,
            'practicalTasksByCategory' => $this->buildPracticalTasks($student),
            'generated_at' => now(),
        ];
    }

    private function buildPracticalTasks(Student $student): array
    {
        $result = [];
        foreach ($student->licenseCategories as $category) {
            $tasks = $category->tasks->map(function ($catTask) use ($student, $category) {
                $studentTask = $student->tasks->first(
                    fn ($t) => $t->task_name === $catTask->task_name && $t->license_category_id === $category->id
                );

                if ($studentTask && $studentTask->is_completed) {
                    return [
                        'task_name' => $catTask->task_name,
                        'date' => $studentTask->completed_at ? $studentTask->completed_at->format('Y-m-d') : '-',
                        'start_time' => '',
                        'end_time' => '',
                        'instructor_name' => $studentTask->completedBy?->name ?? '-',
                    ];
                }

                $completion = $student->taskCompletions->first(
                    fn ($c) => $c->studentTask
                        && $c->studentTask->task_name === $catTask->task_name
                        && $c->studentTask->license_category_id === $category->id
                );

                return [
                    'task_name' => $catTask->task_name,
                    'date' => ($completion && $completion->date) ? $completion->date->format('Y-m-d') : '',
                    'instructor_name' => $completion?->instructor?->name ?? '',
                ];
            });

            $result[] = [
                'category_name' => $category->name . ' (' . $category->letter . ')',
                'tasks' => $tasks,
            ];
        }

        return $result;
    }

    private function emptyResult(): array
    {
        return [
            'student' => null,
            'examTasks' => collect([]),
            'examTaskCompletions' => collect([]),
            'uniqueTaskCompletions' => collect([]),
            'total_exam_lessons' => 0,
            'total_practical_sessions' => 0,
            'generated_at' => now(),
        ];
    }
}
