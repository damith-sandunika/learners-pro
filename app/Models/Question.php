<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Question Model
 * 
 * Represents a theory quiz question (MCQ).
 * Questions are global and shared across all branches for standardized testing.
 * 
 * @package App\Models
 */
class Question extends Model
{
    use SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'quiz_id',
        'question_text',
        'question_image',
        'option_a',
        'option_a_image',
        'option_b',
        'option_b_image',
        'option_c',
        'option_c_image',
        'option_d',
        'option_d_image',
        'correct_option',
        'explanation',
    ];

    /**
     * Get a random set of questions.
     * 
     * @param int $count Number of questions to retrieve
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public static function getRandomQuestions(int $count = 20)
    {
        return static::inRandomOrder()->limit($count)->get();
    }

    /**
     * Check if the provided answer is correct.
     * 
     * @param string $answer The answer to check (A, B, C, or D)
     * @return bool
     */
    public function isCorrect(string $answer): bool
    {
        return strtoupper(trim($answer)) === strtoupper(trim($this->correct_option));
    }

    /**
     * Get the quiz that owns this question.
     * 
     * @return BelongsTo
     */
    public function quiz(): BelongsTo
    {
        return $this->belongsTo(Quiz::class);
    }
}
