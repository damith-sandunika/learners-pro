<?php

namespace App\Actions\Sessions;

use App\Models\ExamTask;
use App\Models\PracticalSession;
use App\Models\Student;
use App\Models\StudentExamTaskCompletion;
use App\Models\StudentLogbook;
use App\Models\StudentTask;
use App\Services\SessionService;

class MarkSessionAttendanceAction
{
    public function __construct(private SessionService $sessionService) {}

    public function execute(int $sessionId, bool $isPresent): void
    {
        $user = auth()->user();
        $session = PracticalSession::findOrFail($sessionId);
        $student = $session->student;

        $this->sessionService->updateSession($sessionId, array_filter([
            'is_present' => $isPresent,
            'status' => $isPresent ? 'Completed' : null,
        ], fn ($v) => $v !== null));

        if (!$isPresent || !$student) {
            return;
        }

        $this->syncLogbook($session, $student, $user);
        $this->syncNextTrainingTask($session, $student, $user);
    }

    private function syncLogbook(PracticalSession $session, Student $student, $user): void
    {
        $existingLogbook = StudentLogbook::where('student_id', $student->id)
            ->whereDate('date', $session->session_date)
            ->first();

        $note = 'Session attended. Attendance marked as Present by ' . ($user->name ?? 'Admin') . '.';

        if (!$existingLogbook) {
            StudentLogbook::create([
                'student_id' => $student->id,
                'instructor_id' => $session->instructor_id ?? $user->id,
                'skills_covered' => [],
                'rating' => 5,
                'instructor_comments' => $note,
                'date' => $session->session_date,
            ]);
        } else {
            $prefix = $existingLogbook->instructor_comments ? $existingLogbook->instructor_comments . "\n\n" : '';
            $existingLogbook->instructor_comments = $prefix . now()->format('Y-m-d H:i') . ': ' . $note;
            $existingLogbook->save();
        }
    }

    private function syncNextTrainingTask(PracticalSession $session, Student $student, $user): void
    {
        $isTheory = strtolower((string) ($session->session_type ?? 'practical')) === 'theory';
        $instructorId = $session->instructor_id ?? $user?->id;

        if ($isTheory) {
            $alreadyLoggedToday = StudentExamTaskCompletion::where('student_id', $student->id)
                ->whereDate('date', $session->session_date)
                ->exists();
            if ($alreadyLoggedToday) {
                return;
            }

            $completedIds = StudentExamTaskCompletion::where('student_id', $student->id)
                ->pluck('exam_task_id')
                ->all();

            $nextExamTask = ExamTask::where('is_active', true)
                ->whereNotIn('id', $completedIds)
                ->orderBy('order')
                ->orderBy('id')
                ->first();

            if ($nextExamTask) {
                StudentExamTaskCompletion::create([
                    'student_id' => $student->id,
                    'exam_task_id' => $nextExamTask->id,
                    'date' => $session->session_date,
                    'start_time' => $session->start_time,
                    'end_time' => $session->end_time,
                    'instructor_id' => $instructorId,
                ]);
            }

            return;
        }

        $alreadyLoggedPractical = StudentTask::where('student_id', $student->id)
            ->where('is_completed', true)
            ->whereDate('completed_at', $session->session_date)
            ->exists();
        if ($alreadyLoggedPractical) {
            return;
        }

        $student->load('licenseCategories.tasks');
        $completedNames = StudentTask::where('student_id', $student->id)
            ->where('is_completed', true)
            ->get(['license_category_id', 'task_name'])
            ->map(fn ($t) => $t->license_category_id . ':' . $t->task_name)
            ->all();

        foreach ($student->licenseCategories as $category) {
            foreach ($category->tasks as $catTask) {
                $key = $category->id . ':' . $catTask->task_name;
                if (!in_array($key, $completedNames, true)) {
                    StudentTask::updateOrCreate(
                        [
                            'student_id' => $student->id,
                            'license_category_id' => $category->id,
                            'task_name' => $catTask->task_name,
                        ],
                        [
                            'description' => $catTask->description,
                            'is_completed' => true,
                            'completed_at' => $session->session_date,
                            'completed_by' => $instructorId,
                        ]
                    );
                    return;
                }
            }
        }
    }
}
