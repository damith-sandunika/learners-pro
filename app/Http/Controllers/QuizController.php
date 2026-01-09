<?php

namespace App\Http\Controllers;

use App\Models\Quiz;
use App\Services\QuizService;
use App\Services\QuizResultService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Quiz Controller
 * 
 * Handles quiz-related HTTP requests.
 * Super Admin: Paper management (CRUD)
 * Students: Take timed exams
 * 
 * @package App\Http\Controllers
 */
class QuizController extends Controller
{
    /**
     * Quiz Service instance.
     * 
     * @var QuizService
     */
    protected QuizService $quizService;

    /**
     * Quiz Result Service instance.
     * 
     * @var QuizResultService
     */
    protected QuizResultService $quizResultService;

    /**
     * Constructor.
     * 
     * @param QuizService $quizService
     * @param QuizResultService $quizResultService
     */
    public function __construct(QuizService $quizService, QuizResultService $quizResultService)
    {
        $this->quizService = $quizService;
        $this->quizResultService = $quizResultService;
    }

    /**
     * Display a listing of quizzes (Super Admin: Paper Management).
     * 
     * @param Request $request
     * @return Response
     */
    public function index(Request $request): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can access this page.');
        }

        $filters = [
            'search' => $request->get('search'),
            'is_active' => $request->get('is_active'),
        ];

        $quizzes = $this->quizService->getAllQuizzes($filters, 15);

        return Inertia::render('Examination/Index', [
            'quizzes' => $quizzes,
            'filters' => $filters,
        ]);
    }

    /**
     * Show the form for creating a new quiz/paper.
     * 
     * @return Response
     */
    public function create(): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can create quizzes.');
        }

        return Inertia::render('Examination/Create');
    }

    /**
     * Store a newly created quiz/paper.
     * 
     * @param Request $request
     * @return RedirectResponse
     */
    public function store(Request $request): RedirectResponse
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can create quizzes.');
        }

        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'time_limit_minutes' => ['required', 'integer', 'min:1', 'max:300'],
            'is_active' => ['nullable', 'boolean'],
        ], [
            'title.required' => 'Quiz title is required.',
            'time_limit_minutes.required' => 'Time limit is required.',
            'time_limit_minutes.min' => 'Time limit must be at least 1 minute.',
            'time_limit_minutes.max' => 'Time limit cannot exceed 300 minutes.',
        ]);

        try {
            $quiz = $this->quizService->createQuiz($request->only([
                'title',
                'description',
                'time_limit_minutes',
                'is_active',
            ]));

            return redirect()
                ->route('examination.show', $quiz->id)
                ->with('success', 'Examination paper created successfully. Now add questions.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to create examination paper: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified quiz with questions (Super Admin: Paper Management).
     * 
     * @param Quiz $quiz
     * @return Response
     */
    public function show(Quiz $quiz): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can view quiz details.');
        }

        try {
            // Load quiz with all relationships
            $quiz = $this->quizService->getQuizById($quiz->id);
            
            // Ensure questions are loaded
            if (!$quiz->relationLoaded('questions')) {
                $quiz->load('questions');
            }
            
            // Convert to array and ensure questions array exists
            $quizData = $quiz->toArray();
            
            // Make sure questions array exists and is properly formatted
            if (!isset($quizData['questions']) || !is_array($quizData['questions'])) {
                $quizData['questions'] = [];
            }
            
            // Ensure all required fields exist with defaults
            $quizData['id'] = $quizData['id'] ?? $quiz->id;
            $quizData['title'] = $quizData['title'] ?? 'Untitled Paper';
            $quizData['description'] = $quizData['description'] ?? null;
            $quizData['time_limit_minutes'] = $quizData['time_limit_minutes'] ?? 60;
            $quizData['is_active'] = $quizData['is_active'] ?? true;

            return Inertia::render('Examination/Show', [
                'quiz' => $quizData,
            ]);
        } catch (\Exception $e) {
            // Log the error for debugging
            \Log::error('Error loading quiz: ' . $e->getMessage(), [
                'quiz_id' => $quiz->id ?? null,
                'trace' => $e->getTraceAsString(),
            ]);
            
            return redirect()
                ->route('examination.index')
                ->with('error', 'Failed to load examination paper: ' . $e->getMessage());
        }
    }

    /**
     * Show the form for editing the specified quiz.
     * 
     * @param Quiz $quiz
     * @return Response
     */
    public function edit(Quiz $quiz): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can edit quizzes.');
        }

        $quiz = $this->quizService->getQuizById($quiz->id);

        return Inertia::render('Examination/Edit', [
            'quiz' => $quiz,
        ]);
    }

    /**
     * Update the specified quiz.
     * 
     * Handles both PATCH and POST requests (POST for method spoofing).
     * 
     * @param Request $request
     * @param Quiz $quiz
     * @return RedirectResponse
     */
    public function update(Request $request, Quiz $quiz): RedirectResponse
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can update quizzes.');
        }

        $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'time_limit_minutes' => ['required', 'integer', 'min:1', 'max:300'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        try {
            $quiz = $this->quizService->updateQuiz($quiz->id, $request->only([
                'title',
                'description',
                'time_limit_minutes',
                'is_active',
            ]));

            return redirect()
                ->route('examination.show', $quiz->id)
                ->with('success', 'Examination paper updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update examination paper: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified quiz.
     * 
     * @param Quiz $quiz
     * @return RedirectResponse
     */
    public function destroy(Quiz $quiz): RedirectResponse
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can delete quizzes.');
        }

        try {
            $this->quizService->deleteQuiz($quiz->id);

            return redirect()
                ->route('examination.index')
                ->with('success', 'Examination paper deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete examination paper: ' . $e->getMessage());
        }
    }

    /**
     * Display available quizzes for students.
     * 
     * @return Response
     */
    public function available(): Response
    {
        $quizzes = $this->quizService->getActiveQuizzes();

        return Inertia::render('Quiz/Available', [
            'quizzes' => $quizzes,
        ]);
    }

    /**
     * Start a quiz for a student.
     * 
     * @param Request $request
     * @param Quiz $quiz
     * @return Response
     */
    public function start(Request $request, Quiz $quiz): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isStudent()) {
            abort(403, 'Only students can take quizzes.');
        }

        // Find student by user email
        $student = \App\Models\Student::where('email', $user->email)->first();
        
        if (!$student) {
            abort(404, 'Student record not found.');
        }

        // Start the quiz
        $result = $this->quizResultService->startQuiz($quiz->id, $student->id);
        
        // Load quiz with all questions
        $quiz = $this->quizService->getQuizById($quiz->id);
        
        // Ensure questions are loaded
        if (!$quiz->relationLoaded('questions')) {
            $quiz->load('questions');
        }
        
        // Convert to array for Inertia
        $quizData = $quiz->toArray();
        if (!isset($quizData['questions']) || !is_array($quizData['questions'])) {
            $quizData['questions'] = [];
        }

        return Inertia::render('Quiz/Take', [
            'quiz' => $quizData,
            'result' => $result->toArray(),
        ]);
    }

    /**
     * Submit quiz answers.
     * 
     * @param Request $request
     * @param Quiz $quiz
     * @return RedirectResponse
     */
    public function submit(Request $request, Quiz $quiz): RedirectResponse
    {
        $user = auth()->user();
        
        if (!$user || !$user->isStudent()) {
            abort(403, 'Only students can submit quizzes.');
        }

        $request->validate([
            'result_id' => ['required', 'integer', 'exists:quiz_results,id'],
            'answers' => ['required', 'array'],
            'answers.*.question_id' => ['required', 'integer', 'exists:questions,id'],
            'answers.*.selected_option' => ['required', 'string', 'in:A,B,C,D'],
            'time_taken' => ['required', 'integer', 'min:0'],
        ]);

        try {
            $result = $this->quizResultService->submitQuiz(
                $request->result_id,
                $request->answers,
                $request->time_taken
            );

            return redirect()
                ->route('quiz.result', $result->id)
                ->with('success', 'Quiz submitted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to submit quiz: ' . $e->getMessage());
        }
    }
}
