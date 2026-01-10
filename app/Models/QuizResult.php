<?php

namespace App\Models;

use App\Models\Scopes\BranchScope;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Quiz Result Model
 * 
 * Represents a student's examination result.
 * Results are scoped to branches for data isolation.
 * 
 * @package App\Models
 */
class QuizResult extends Model
{
    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'student_id',
        'quiz_id',
        'total_questions',
        'correct_answers',
        'score',
        'time_taken',
        'answers',
        'started_at',
        'completed_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'score' => 'decimal:2',
            'answers' => 'array',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * The "booted" method of the model.
     * 
     * Applies the BranchScope Global Scope to automatically filter
     * quiz results by the authenticated user's branch_id via student relationship.
     * Super admins (with null branch_id) can see all results.
     * 
     * @return void
     */
    protected static function booted(): void
    {
        // Apply Global Scope for multi-tenancy security
        // This ensures users can ONLY see results from their branch
        static::addGlobalScope(new BranchScope);
    }

    /**
     * Get the student who took this quiz.
     * 
     * @return BelongsTo
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Get the quiz that was taken.
     * 
     * @return BelongsTo
     */
    public function quiz(): BelongsTo
    {
        return $this->belongsTo(Quiz::class);
    }

    /**
     * Calculate and set the score percentage.
     * 
     * @return void
     */
    public function calculateScore(): void
    {
        if ($this->total_questions > 0) {
            $this->score = ($this->correct_answers / $this->total_questions) * 100;
        } else {
            $this->score = 0;
        }
    }

    /**
     * Check if the quiz result is a pass.
     * 
     * Passing rule: Student must score 35 or more correct answers out of 50 questions.
     * 
     * @return bool
     */
    public function isPassed(): bool
    {
        // Passing rule: 35 or more correct answers out of 50
        return $this->correct_answers >= 35;
    }

    /**
     * Get the pass status as a string.
     * 
     * @return string 'Pass' or 'Fail'
     */
    public function getPassStatus(): string
    {
        return $this->isPassed() ? 'Pass' : 'Fail';
    }
}
