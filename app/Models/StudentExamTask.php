<?php

namespace App\Models;

use App\Models\Scopes\BranchScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Student Exam Task Model
 * 
 * Represents a written exam/theory task completion for a student.
 * Tasks are defined in exam_tasks and marked as done by Admins/Instructors.
 * 
 * @package App\Models
 */
class StudentExamTask extends Model
{
    use SoftDeletes;

    protected static function booted(): void
    {
        static::addGlobalScope(new BranchScope);
    }

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'student_id',
        'exam_task_id',
        'is_completed',
        'completed_at',
        'completed_by',
        'notes',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_completed' => 'boolean',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * Get the student that owns this task.
     * 
     * @return BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Get the exam task definition.
     * 
     * @return BelongsTo
     */
    public function examTask(): BelongsTo
    {
        return $this->belongsTo(ExamTask::class);
    }

    /**
     * Get the user who completed this task.
     * 
     * @return BelongsTo
     */
    public function completedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }
}
