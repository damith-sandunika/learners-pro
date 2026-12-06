<?php

namespace App\Actions\ExamTrial;

use App\Models\ChangeLog;
use App\Models\ExamAttempt;
use App\Models\Student;

class RecordExamResultAction
{
    public function execute(Student $student, string $status, string $date, ?string $nextDate = null): void
    {
        if (!in_array($status, ['Passed', 'Failed'], true)) {
            return;
        }

        $recordedBy = auth()->user()?->name ?? 'System';
        $attemptNumber = $student->examAttempts()->count() + 1;

        $student->exam_status = $status;

        ExamAttempt::create([
            'student_id' => $student->id,
            'exam_date' => $date,
            'status' => $status,
            'attempt_number' => $attemptNumber,
            'notes' => "Recorded by {$recordedBy}",
        ]);

        $student->exam_attempt_number = $student->examAttempts()->count();

        if ($status === 'Passed') {
            $student->written_exam_date ??= $date;
            if (in_array($student->current_step, ['registration', 'written_exam'], true)) {
                $student->current_step = 'trial';
            }
            $student->exam_scheduled_date = null;
        } else {
            $student->exam_scheduled_date = $nextDate ?: null;
            if ($nextDate) {
                $student->written_exam_date = $nextDate;
            }
        }

        $student->save();

        ChangeLog::record(
            $student->branch_id,
            'exam_results',
            $student->id,
            trim(($student->index_number ? $student->index_number . ' - ' : '') . $student->full_name),
            strtolower($status),
            "Written Exam Attempt #{$attemptNumber} marked {$status}",
            null,
            [
                'type' => 'Written Exam',
                'attempt' => $attemptNumber,
                'status' => $status,
                'date' => $date,
                'recorded_by' => $recordedBy,
            ]
        );
    }
}
