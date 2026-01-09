<?php

namespace App\Services;

use App\Models\Quiz;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Quiz Service
 * 
 * Handles all business logic related to quizzes/examination papers.
 * 
 * @package App\Services
 */
class QuizService extends BaseService
{
    /**
     * Get all quizzes.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator|Collection
     */
    public function getAllQuizzes(array $filters = [], int $perPage = 15)
    {
        $query = Quiz::with(['creator', 'questions']);

        // Apply search filter
        if (isset($filters['search']) && $filters['search'] !== '') {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by active status
        if (isset($filters['is_active'])) {
            $query->where('is_active', $filters['is_active']);
        }

        $query->orderBy('created_at', 'desc');

        if ($perPage > 0) {
            return $query->paginate($perPage);
        }

        return $query->get();
    }

    /**
     * Get a quiz by ID with all questions.
     * 
     * @param int $id
     * @return Quiz
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getQuizById(int $id): Quiz
    {
        // Load quiz with questions only (creator relationship may not exist)
        $quiz = Quiz::with('questions')->findOrFail($id);
        
        // Ensure questions are always loaded, even if empty
        if (!$quiz->relationLoaded('questions')) {
            $quiz->load('questions');
        }
        
        return $quiz;
    }

    /**
     * Get active quizzes for students.
     * 
     * @return Collection
     */
    public function getActiveQuizzes(): Collection
    {
        return Quiz::where('is_active', true)
            ->with('questions')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Create a new quiz.
     * 
     * @param array $data
     * @return Quiz
     */
    public function createQuiz(array $data): Quiz
    {
        $user = $this->getUser();
        $data['created_by'] = $user->id;
        
        return Quiz::create($data);
    }

    /**
     * Update an existing quiz.
     * 
     * @param int $id
     * @param array $data
     * @return Quiz
     */
    public function updateQuiz(int $id, array $data): Quiz
    {
        $quiz = $this->getQuizById($id);
        $quiz->update($data);

        return $quiz->fresh(['creator', 'questions']);
    }

    /**
     * Delete a quiz (soft delete).
     * 
     * @param int $id
     * @return bool
     */
    public function deleteQuiz(int $id): bool
    {
        $quiz = $this->getQuizById($id);
        return $quiz->delete();
    }
}

