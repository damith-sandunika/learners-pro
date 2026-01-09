<?php

namespace App\Http\Controllers;

use App\Models\QuizResult;
use App\Services\QuizResultService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Quiz Result Controller
 * 
 * Handles quiz result viewing.
 * Super Admins: Can view all results
 * Branch Managers & Instructors: Can view results for their branch students
 * Students: Can view their own results
 * 
 * @package App\Http\Controllers
 */
class QuizResultController extends Controller
{
    /**
     * Quiz Result Service instance.
     * 
     * @var QuizResultService
     */
    protected QuizResultService $quizResultService;

    /**
     * Constructor.
     * 
     * @param QuizResultService $quizResultService
     */
    public function __construct(QuizResultService $quizResultService)
    {
        $this->quizResultService = $quizResultService;
    }

    /**
     * Display a listing of quiz results.
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $user = auth()->user();
        
        $filters = [
            'student_id' => $request->get('student_id'),
            'quiz_id' => $request->get('quiz_id'),
        ];

        // Students can only see their own results
        if ($user->isStudent()) {
            $student = \App\Models\Student::where('email', $user->email)->first();
            if ($student) {
                $filters['student_id'] = $student->id;
            }
        }

        $results = $this->quizResultService->getAllResults($filters, 15);

        return Inertia::render('Quiz/Results', [
            'results' => $results,
            'filters' => $filters,
        ]);
    }

    /**
     * Display the specified quiz result with detailed answers.
     * 
     * @param QuizResult $result
     * @return Response
     */
    public function show(QuizResult $result): Response
    {
        $user = auth()->user();
        
        // Students can only view their own results
        if ($user->isStudent()) {
            $student = \App\Models\Student::where('email', $user->email)->first();
            if (!$student || $result->student_id !== $student->id) {
                abort(403, 'You can only view your own quiz results.');
            }
        }

        $result = $this->quizResultService->getResultById($result->id);

        return Inertia::render('Quiz/Result', [
            'result' => $result,
        ]);
    }
}
