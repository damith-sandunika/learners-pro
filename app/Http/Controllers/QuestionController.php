<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreQuestionRequest;
use App\Services\QuestionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Question Controller
 * 
 * Handles all question-related HTTP requests.
 * Uses QuestionService for business logic.
 * Questions are global (not branch-specific) for standardized testing.
 * 
 * @package App\Http\Controllers
 */
class QuestionController extends Controller
{
    /**
     * Question Service instance.
     * 
     * @var QuestionService
     */
    protected QuestionService $questionService;

    /**
     * Constructor.
     * 
     * @param QuestionService $questionService
     */
    public function __construct(QuestionService $questionService)
    {
        $this->questionService = $questionService;
    }

    /**
     * Display a listing of questions for a specific quiz.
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
            'quiz_id' => $request->get('quiz_id'),
        ];

        $questions = $this->questionService->getAllQuestions($filters, 15);
        
        // Get quiz if quiz_id is provided
        $quiz = null;
        if ($filters['quiz_id']) {
            $quiz = \App\Models\Quiz::find($filters['quiz_id']);
        }

        return Inertia::render('Examination/Questions', [
            'questions' => $questions,
            'filters' => $filters,
            'quiz' => $quiz,
        ]);
    }

    /**
     * Show the form for creating a new question.
     * 
     * @param \App\Models\Quiz $quiz
     * @return Response
     */
    public function create(\App\Models\Quiz $quiz): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can create questions.');
        }

        return Inertia::render('Examination/QuestionCreate', [
            'quiz' => $quiz,
        ]);
    }

    /**
     * Store a newly created question.
     * 
     * @param \App\Models\Quiz $quiz
     * @param StoreQuestionRequest $request
     * @return RedirectResponse
     */
    public function store(\App\Models\Quiz $quiz, StoreQuestionRequest $request): RedirectResponse
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can create questions.');
        }

        try {
            $data = $request->validated();
            
            // Ensure quiz_id is set from route parameter
            $data['quiz_id'] = $quiz->id;
            
            // Handle image uploads - store in quiz_images folder
            $imageFields = ['question_image', 'option_a_image', 'option_b_image', 'option_c_image', 'option_d_image'];
            foreach ($imageFields as $field) {
                if ($request->hasFile($field)) {
                    $file = $request->file($field);
                    $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                    $path = $file->storeAs('quiz_images', $filename, 'public');
                    $data[$field] = $path;
                }
            }
            
            $question = $this->questionService->createQuestion($data);

            return redirect()
                ->route('examination.show', $quiz->id)
                ->with('success', 'Question added successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to add question: ' . $e->getMessage());
        }
    }

    /**
     * Show the form for editing the specified question.
     * 
     * @param int $id
     * @return Response
     */
    public function edit(int $id): Response
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can edit questions.');
        }

        $question = $this->questionService->getQuestionById($id);

        return Inertia::render('Examination/QuestionEdit', [
            'question' => $question,
        ]);
    }

    /**
     * Update the specified question.
     * 
     * @param Request|StoreQuestionRequest $request
     * @param int $id
     * @return RedirectResponse
     */
    public function update(Request|StoreQuestionRequest $request, int $id): RedirectResponse
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can update questions.');
        }

        try {
            // Validate the request - handle both Request and StoreQuestionRequest
            if ($request instanceof StoreQuestionRequest) {
                $data = $request->validated();
            } else {
                // Manual validation for POST requests (file uploads)
                $data = $request->validate([
                    'quiz_id' => ['required', 'integer', 'exists:quizzes,id'],
                    'question_text' => ['required', 'string', 'max:2000'],
                    'question_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
                    'option_a' => ['required', 'string', 'max:2000'],
                    'option_a_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
                    'option_b' => ['required', 'string', 'max:2000'],
                    'option_b_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
                    'option_c' => ['required', 'string', 'max:2000'],
                    'option_c_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
                    'option_d' => ['required', 'string', 'max:2000'],
                    'option_d_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
                    'correct_option' => ['required', 'string', 'in:A,B,C,D'],
                    'explanation' => ['nullable', 'string', 'max:2000'],
                ]);
            }
            
            // Handle image uploads - store in quiz_images folder
            $imageFields = ['question_image', 'option_a_image', 'option_b_image', 'option_c_image', 'option_d_image'];
            foreach ($imageFields as $field) {
                if ($request->hasFile($field)) {
                    // Delete old image if exists
                    $question = $this->questionService->getQuestionById($id);
                    if ($question->$field && \Storage::disk('public')->exists($question->$field)) {
                        \Storage::disk('public')->delete($question->$field);
                    }
                    
                    $file = $request->file($field);
                    $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
                    $path = $file->storeAs('quiz_images', $filename, 'public');
                    $data[$field] = $path;
                }
            }
            
            $question = $this->questionService->updateQuestion($id, $data);

            $quizId = $data['quiz_id'] ?? $question->quiz_id;
            $redirectRoute = $quizId 
                ? route('examination.show', $quizId)
                : route('examination.index');

            return redirect()
                ->to($redirectRoute)
                ->with('success', 'Question updated successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update question: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified question.
     * 
     * @param Request $request
     * @param int $id
     * @return RedirectResponse
     */
    public function destroy(Request $request, int $id): RedirectResponse
    {
        $user = auth()->user();
        
        if (!$user || !$user->isSuperAdmin()) {
            abort(403, 'Only Super Admins can delete questions.');
        }

        try {
            $question = $this->questionService->getQuestionById($id);
            $quizId = $question->quiz_id;
            
            // Delete associated images
            $imageFields = ['question_image', 'option_a_image', 'option_b_image', 'option_c_image', 'option_d_image'];
            foreach ($imageFields as $field) {
                if ($question->$field && \Storage::disk('public')->exists($question->$field)) {
                    \Storage::disk('public')->delete($question->$field);
                }
            }
            
            $this->questionService->deleteQuestion($id);

            $redirectRoute = $quizId 
                ? route('examination.show', $quizId)
                : route('examination.index');

            return redirect()
                ->to($redirectRoute)
                ->with('success', 'Question deleted successfully.');
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->with('error', 'Failed to delete question: ' . $e->getMessage());
        }
    }
}
