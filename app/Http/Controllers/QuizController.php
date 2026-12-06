<?php

namespace App\Http\Controllers;

use App\Models\Quiz;
use App\Services\QuizService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;

class QuizController extends Controller
{
    public function __construct(protected QuizService $quizService) {}

    public function index(Request $request): Response
    {
        $this->authorizeSuperAdmin();
        $filters = $request->only(['search', 'is_active']);

        return Inertia::render('Examination/Index', [
            'quizzes' => $this->quizService->getAllQuizzes($filters, 15),
            'filters' => $filters,
        ]);
    }

    public function create(): Response
    {
        $this->authorizeSuperAdmin();
        return Inertia::render('Examination/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorizeSuperAdmin();
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'time_limit_minutes' => ['required', 'integer', 'min:1', 'max:300'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        try {
            $quiz = $this->quizService->createQuiz($validated);
            return redirect()->route('examination.show', $quiz->id)
                ->with('success', 'Examination paper created successfully. Now add questions.');
        } catch (\Exception $e) {
            Log::error('Quiz create failed', ['error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to create examination paper.');
        }
    }

    public function show(Quiz $quiz): Response|RedirectResponse
    {
        $this->authorizeSuperAdmin();

        try {
            $quiz = $this->quizService->getQuizById($quiz->id);
            $quiz->loadMissing('questions');
            $quizData = $quiz->toArray();
            $quizData['questions'] ??= [];

            return Inertia::render('Examination/Show', ['quiz' => $quizData]);
        } catch (\Exception $e) {
            Log::error('Error loading quiz', ['quiz_id' => $quiz->id, 'error' => $e->getMessage()]);
            return redirect()->route('examination.index')->with('error', 'Failed to load examination paper.');
        }
    }

    public function edit(Quiz $quiz): Response
    {
        $this->authorizeSuperAdmin();
        return Inertia::render('Examination/Edit', [
            'quiz' => $this->quizService->getQuizById($quiz->id),
        ]);
    }

    public function update(Request $request, Quiz $quiz): RedirectResponse
    {
        $this->authorizeSuperAdmin();
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'time_limit_minutes' => ['required', 'integer', 'min:1', 'max:300'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        try {
            $quiz = $this->quizService->updateQuiz($quiz->id, $validated);
            return redirect()->route('examination.show', $quiz->id)->with('success', 'Examination paper updated successfully.');
        } catch (\Exception $e) {
            Log::error('Quiz update failed', ['quiz_id' => $quiz->id, 'error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to update examination paper.');
        }
    }

    public function destroy(Quiz $quiz): RedirectResponse
    {
        $this->authorizeSuperAdmin();

        try {
            $this->quizService->deleteQuiz($quiz->id);
            return redirect()->route('examination.index')->with('success', 'Examination paper deleted successfully.');
        } catch (\Exception $e) {
            Log::error('Quiz delete failed', ['quiz_id' => $quiz->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to delete examination paper.');
        }
    }

    private function authorizeSuperAdmin(): void
    {
        $user = auth()->user();
        if (!$user || !$user->isSaasAdmin()) {
            abort(403, 'Only Super Admins can manage examination papers.');
        }
    }
}
