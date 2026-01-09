<?php

namespace App\Services;

use App\Models\Question;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Question Service
 * 
 * Handles all business logic related to theory quiz questions.
 * Questions are global (not branch-specific) for standardized testing.
 * 
 * @package App\Services
 */
class QuestionService
{
    /**
     * Get all questions.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator|Collection
     */
    public function getAllQuestions(array $filters = [], int $perPage = 15)
    {
        $query = Question::with('quiz');

        // Filter by quiz_id
        if (isset($filters['quiz_id']) && $filters['quiz_id'] !== '') {
            $query->where('quiz_id', $filters['quiz_id']);
        }

        // Apply search filter
        if (isset($filters['search']) && $filters['search'] !== '') {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('question_text', 'like', "%{$search}%")
                    ->orWhere('option_a', 'like', "%{$search}%")
                    ->orWhere('option_b', 'like', "%{$search}%")
                    ->orWhere('option_c', 'like', "%{$search}%")
                    ->orWhere('option_d', 'like', "%{$search}%");
            });
        }

        $query->orderBy('created_at', 'desc');

        if ($perPage > 0) {
            return $query->paginate($perPage);
        }

        return $query->get();
    }

    /**
     * Get a question by ID.
     * 
     * @param int $id
     * @return Question
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getQuestionById(int $id): Question
    {
        return Question::findOrFail($id);
    }

    /**
     * Get random questions for quiz.
     * 
     * @param int $count Number of questions to retrieve (default: 20)
     * @return Collection
     */
    public function getRandomQuestions(int $count = 20): Collection
    {
        return Question::getRandomQuestions($count);
    }

    /**
     * Create a new question.
     * 
     * @param array $data
     * @return Question
     */
    public function createQuestion(array $data): Question
    {
        return Question::create($data);
    }

    /**
     * Update an existing question with image handling.
     * 
     * @param int $id
     * @param array $data
     * @return Question
     */
    public function updateQuestion(int $id, array $data): Question
    {
        $question = $this->getQuestionById($id);
        
        // Handle image deletions and updates
        $imageFields = ['question_image', 'option_a_image', 'option_b_image', 'option_c_image', 'option_d_image'];
        foreach ($imageFields as $field) {
            // If field is set to null or empty string, delete old image
            if (isset($data[$field]) && ($data[$field] === null || $data[$field] === '')) {
                if ($question->$field && \Storage::disk('public')->exists($question->$field)) {
                    \Storage::disk('public')->delete($question->$field);
                }
                $data[$field] = null;
            }
            // If it's a file upload, it will be handled in the controller
        }
        
        $question->update($data);

        return $question->fresh('quiz');
    }

    /**
     * Delete a question (soft delete).
     * 
     * @param int $id
     * @return bool
     */
    public function deleteQuestion(int $id): bool
    {
        $question = $this->getQuestionById($id);
        return $question->delete();
    }
}

