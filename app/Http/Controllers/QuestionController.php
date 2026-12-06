<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreQuestionRequest;
use App\Models\Quiz;
use App\Services\QuestionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class QuestionController extends Controller
{
    private const IMAGE_FIELDS = [
        'question_image',
        'option_a_image',
        'option_b_image',
        'option_c_image',
        'option_d_image',
    ];

    public function __construct(protected QuestionService $questionService) {}

    public function index(Request $request): Response
    {
        $this->authorizeSuperAdmin();
        $filters = $request->only(['search', 'quiz_id']);

        return Inertia::render('Examination/Questions', [
            'questions' => $this->questionService->getAllQuestions($filters, 15),
            'filters' => $filters,
            'quiz' => !empty($filters['quiz_id']) ? Quiz::find($filters['quiz_id']) : null,
        ]);
    }

    public function create(Quiz $quiz): Response
    {
        $this->authorizeSuperAdmin();
        return Inertia::render('Examination/QuestionCreate', ['quiz' => $quiz]);
    }

    public function store(Quiz $quiz, StoreQuestionRequest $request): RedirectResponse
    {
        $this->authorizeSuperAdmin();

        try {
            $data = $request->validated();
            $data['quiz_id'] = $quiz->id;
            $data = $this->handleImageUploads($request, $data);

            $this->questionService->createQuestion($data);

            return redirect()->route('examination.show', $quiz->id)->with('success', 'Question added successfully.');
        } catch (\Exception $e) {
            Log::error('Question create failed', ['quiz_id' => $quiz->id, 'error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to add question.');
        }
    }

    public function edit(int $id): Response
    {
        $this->authorizeSuperAdmin();
        return Inertia::render('Examination/QuestionEdit', [
            'question' => $this->questionService->getQuestionById($id),
        ]);
    }

    public function update(Request|StoreQuestionRequest $request, int $id): RedirectResponse
    {
        $this->authorizeSuperAdmin();

        try {
            $data = $request instanceof StoreQuestionRequest
                ? $request->validated()
                : $request->validate([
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

            $existing = $this->questionService->getQuestionById($id);
            $data = $this->handleImageUploads($request, $data, $existing);
            $question = $this->questionService->updateQuestion($id, $data);

            $quizId = $data['quiz_id'] ?? $question->quiz_id;
            $redirectRoute = $quizId ? route('examination.show', $quizId) : route('examination.index');

            return redirect()->to($redirectRoute)->with('success', 'Question updated successfully.');
        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Exception $e) {
            Log::error('Question update failed', ['question_id' => $id, 'error' => $e->getMessage()]);
            return redirect()->back()->withInput()->with('error', 'Failed to update question.');
        }
    }

    public function destroy(int $id): RedirectResponse
    {
        $this->authorizeSuperAdmin();

        try {
            $question = $this->questionService->getQuestionById($id);
            $quizId = $question->quiz_id;
            $this->questionService->deleteQuestion($id);

            return redirect()->route('examination.show', $quizId)->with('success', 'Question deleted successfully.');
        } catch (\Exception $e) {
            Log::error('Question delete failed', ['question_id' => $id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to delete question.');
        }
    }

    private function handleImageUploads(Request $request, array $data, $existing = null): array
    {
        foreach (self::IMAGE_FIELDS as $field) {
            if (!$request->hasFile($field)) {
                continue;
            }
            if ($existing && $existing->$field && Storage::disk('public')->exists($existing->$field)) {
                Storage::disk('public')->delete($existing->$field);
            }
            $file = $request->file($field);
            $filename = time() . '_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $data[$field] = $file->storeAs('quiz_images', $filename, 'public');
        }
        return $data;
    }

    private function authorizeSuperAdmin(): void
    {
        $user = auth()->user();
        if (!$user || !$user->isSaasAdmin()) {
            abort(403, 'Only Super Admins can manage questions.');
        }
    }
}
