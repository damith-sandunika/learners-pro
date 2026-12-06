<?php

namespace App\Actions\ExamTrial;

use App\Models\ExamAttempt;
use App\Models\Student;

class RecordExamResultAction
{
    public function execute(Student $student, string $status, string $date): void
    {
        if (!in_array($status, ['Passed', 'Failed'], true)) {
            return;
        }

        $student->exam_status = $status;
        if ($status === 'Passed') {
            $student->written_exam_date ??= $date;
            if ($student->current_step === 'written_exam') {
                $student->current_step = 'trial';
            }
        }

        ExamAttempt::create([
            'student_id' => $student->id,
            'exam_date' => $date,
            'status' => $status,
            'attempt_number' => $student->examAttempts()->count() + 1,
        ]);

        $student->exam_scheduled_date = null;
        $student->save();
    }
}
