<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Exam Task Model
 * 
 * Represents a written/exam lesson/task that can be assigned to students.
 * 
 * @package App\Models
 */
class ExamTask extends Model
{
    protected $fillable = [
        'task_name',
        'description',
        'order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get all student completions for this exam task.
     * 
     * @return HasMany
     */
    public function studentCompletions(): HasMany
    {
        return $this->hasMany(StudentExamTaskCompletion::class, 'exam_task_id');
    }
}
