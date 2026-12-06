<?php

namespace App\Models;

use App\Models\Scopes\BranchScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Student Task Model
 * 
 * Represents a practical training task for a student.
 * Tasks are defined by Admin/Owner and marked as done by Instructors.
 * 
 * @package App\Models
 */
class StudentTask extends Model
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
        'license_category_id',
        'task_name',
        'description',
        'is_completed',
        'completed_at',
        'completed_by',
        'instructor_notes',
        'order',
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
            'order' => 'integer',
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
     * Get the license category this task belongs to.
     * 
     * @return BelongsTo
     */
    public function licenseCategory(): BelongsTo
    {
        return $this->belongsTo(LicenseCategory::class, 'license_category_id');
    }

    /**
     * Get the instructor who completed this task.
     * 
     * @return BelongsTo
     */
    public function completedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }

    /**
     * Get all completion sessions for this task.
     * 
     * @return HasMany
     */
    public function completions(): HasMany
    {
        return $this->hasMany(StudentTaskCompletion::class)->orderBy('date', 'desc')->orderBy('start_time', 'desc');
    }
}
