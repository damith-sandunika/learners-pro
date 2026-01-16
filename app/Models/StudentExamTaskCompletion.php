<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Student Exam Task Completion Model
 * 
 * Tracks individual written/exam lesson completion sessions for students.
 * 
 * @package App\Models
 */
class StudentExamTaskCompletion extends Model
{
    protected $fillable = [
        'student_id',
        'exam_task_id',
        'date',
        'start_time',
        'end_time',
        'instructor_id',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
        ];
    }

    /**
     * Get the student.
     * 
     * @return BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Get the exam task.
     * 
     * @return BelongsTo
     */
    public function examTask(): BelongsTo
    {
        return $this->belongsTo(ExamTask::class);
    }

    /**
     * Get the instructor who conducted the lesson.
     * 
     * @return BelongsTo
     */
    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }
}
