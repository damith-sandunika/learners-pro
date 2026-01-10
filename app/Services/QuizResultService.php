<?php

namespace App\Services;

use App\Models\Quiz;
use App\Models\QuizResult;
use App\Models\Question;
use App\Models\Student;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

/**
 * Quiz Result Service
 * 
 * Handles all business logic related to quiz results.
 * Results are scoped to branches via Global Scope.
 * 
 * @package App\Services
 */
class QuizResultService extends BaseService
{
    /**
     * Get all quiz results.
     * 
     * Global Scope automatically filters by branch_id via student relationship.
     * 
     * @param array $filters
     * @param int $perPage
     * @return LengthAwarePaginator|Collection
     */
    public function getAllResults(array $filters = [], int $perPage = 15)
    {
        $query = QuizResult::with(['student', 'quiz']);

        // Apply filters
        if (isset($filters['student_id']) && $filters['student_id'] !== '') {
            $query->where('student_id', $filters['student_id']);
        }

        if (isset($filters['quiz_id']) && $filters['quiz_id'] !== '') {
            $query->where('quiz_id', $filters['quiz_id']);
        }

        $query->orderBy('completed_at', 'desc');

        if ($perPage > 0) {
            return $query->paginate($perPage);
        }

        return $query->get();
    }

    /**
     * Get a quiz result by ID.
     * 
     * Global Scope ensures user can only access results from their branch.
     * 
     * @param int $id
     * @return QuizResult
     * @throws \Illuminate\Database\Eloquent\ModelNotFoundException
     */
    public function getResultById(int $id): QuizResult
    {
        return QuizResult::with(['student', 'quiz', 'quiz.questions'])->findOrFail($id);
    }

    /**
     * Start a quiz for a student.
     * 
     * @param int $quizId
     * @param int $studentId
     * @return QuizResult
     */
    public function startQuiz(int $quizId, int $studentId): QuizResult
    {
        $quiz = Quiz::with('questions')->findOrFail($quizId);
        $student = Student::findOrFail($studentId);

        // Check if student already has an incomplete attempt
        $existingResult = QuizResult::where('student_id', $studentId)
            ->where('quiz_id', $quizId)
            ->whereNull('completed_at')
            ->first();

        if ($existingResult) {
            return $existingResult;
        }

        // Create new quiz result
        $result = QuizResult::create([
            'student_id' => $studentId,
            'quiz_id' => $quizId,
            'total_questions' => $quiz->questions->count(),
            'started_at' => now(),
        ]);

        return $result->load(['student', 'quiz', 'quiz.questions']);
    }

    /**
     * Submit quiz answers and calculate score.
     * 
     * @param int $resultId
     * @param array $answers Array of answers: [{"question_id": 1, "selected_option": "A"}, ...]
     * @param int $timeTaken Time taken in seconds
     * @return QuizResult
     */
    public function submitQuiz(int $resultId, array $answers, int $timeTaken): QuizResult
    {
        return DB::transaction(function () use ($resultId, $answers, $timeTaken) {
            $result = $this->getResultById($resultId);
            
            // Load quiz with questions
            $quiz = $result->quiz()->with('questions')->first();
            $questions = $quiz->questions->keyBy('id');
            
            $correctAnswers = 0;
            $processedAnswers = [];
            
            // Process each answer
            foreach ($answers as $answer) {
                $questionId = $answer['question_id'];
                $selectedOption = strtoupper(trim($answer['selected_option'] ?? ''));
                
                if (!isset($questions[$questionId])) {
                    continue;
                }
                
                $question = $questions[$questionId];
                $isCorrect = $question->isCorrect($selectedOption);
                
                if ($isCorrect) {
                    $correctAnswers++;
                }
                
                $processedAnswers[] = [
                    'question_id' => $questionId,
                    'selected_option' => $selectedOption,
                    'is_correct' => $isCorrect,
                ];
            }
            
            // Update result
            $result->correct_answers = $correctAnswers;
            $result->time_taken = $timeTaken;
            $result->answers = $processedAnswers;
            $result->completed_at = now();
            $result->calculateScore();
            
            // Update student exam status if this is their written exam
            // Passing rule: 35 or more correct answers out of 50
            if ($result->isPassed()) {
                $result->student->exam_status = \App\ExamStatus::PASSED;
                $result->student->written_exam_date = now();
            } else {
                $result->student->exam_status = \App\ExamStatus::FAILED;
            }
            $result->student->save();
            
            $result->save();
            
            return $result->fresh(['student', 'quiz', 'quiz.questions']);
        });
    }

    /**
     * Get quiz results for a specific student.
     * 
     * @param int $studentId
     * @return Collection
     */
    public function getStudentResults(int $studentId): Collection
    {
        return QuizResult::where('student_id', $studentId)
            ->with(['quiz'])
            ->orderBy('completed_at', 'desc')
            ->get();
    }
}

