<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Student Task Completion Model
 * 
 * Tracks individual practical task completion sessions with timing and vehicle details.
 * 
 * @package App\Models
 */
class StudentTaskCompletion extends Model
{
    protected $fillable = [
        'student_id',
        'student_task_id',
        'date',
        'start_time',
        'end_time',
        'vehicle_id',
        'driven_km',
        'instructor_id',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'driven_km' => 'decimal:2',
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
     * Get the student task.
     * 
     * @return BelongsTo
     */
    public function studentTask(): BelongsTo
    {
        return $this->belongsTo(StudentTask::class);
    }

    /**
     * Get the vehicle used.
     * 
     * @return BelongsTo
     */
    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    /**
     * Get the instructor who conducted the training.
     * 
     * @return BelongsTo
     */
    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }
}
