<?php

namespace App\Models;

use App\Models\Scopes\BranchScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Student Logbook Model
 * 
 * Represents an instructor feedback entry in a student's progress logbook.
 * Each entry is linked to a student and an instructor.
 * 
 * @package App\Models
 */
class StudentLogbook extends Model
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
        'instructor_id',
        'skills_covered',
        'rating',
        'instructor_comments',
        'date',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'skills_covered' => 'array',
            'date' => 'date',
            'rating' => 'integer',
        ];
    }

    /**
     * The "booted" method of the model.
     * 
     * Note: BranchScope is applied via the Student relationship.
     * When accessing logbooks through $student->logbooks, the Student's
     * BranchScope ensures branch isolation. Direct queries should use
     * whereHas('student') to ensure proper filtering.
     * 
     * @return void
     */
    protected static function booted(): void
    {
        // Branch isolation is handled via the Student relationship
        // The Student model applies BranchScope, so logbooks accessed
        // through students are automatically filtered
    }

    /**
     * Get the student that owns this logbook entry.
     * 
     * @return BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Get the instructor (user) who created this logbook entry.
     * 
     * @return BelongsTo
     */
    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }
}
