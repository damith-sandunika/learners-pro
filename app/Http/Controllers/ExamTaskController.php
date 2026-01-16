<?php

namespace App\Http\Controllers;

use App\Models\ExamTask;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ExamTaskController extends Controller
{
    /**
     * Display a listing of exam tasks.
     * 
     * @return Response
     */
    public function index(): Response
    {
        $examTasks = ExamTask::where('is_active', true)
            ->orderBy('order')
            ->get();

        return Inertia::render('ExamTasks/Index', [
            'examTasks' => $examTasks,
        ]);
    }

    /**
     * Store a newly created exam task.
     * 
     * @param Request $request
     * @return RedirectResponse
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'task_name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'order' => ['nullable', 'integer', 'min:0'],
        ]);

        $maxOrder = ExamTask::max('order') ?? 0;
        
        ExamTask::create([
            'task_name' => $validated['task_name'],
            'description' => $validated['description'] ?? null,
            'order' => $validated['order'] ?? ($maxOrder + 1),
            'is_active' => true,
        ]);

        return redirect()
            ->back()
            ->with('success', 'Exam task created successfully.');
    }

    /**
     * Update the specified exam task.
     * 
     * @param Request $request
     * @param ExamTask $examTask
     * @return RedirectResponse
     */
    public function update(Request $request, ExamTask $examTask): RedirectResponse
    {
        $validated = $request->validate([
            'task_name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'order' => ['nullable', 'integer', 'min:0'],
        ]);

        $examTask->update([
            'task_name' => $validated['task_name'],
            'description' => $validated['description'] ?? null,
            'order' => $validated['order'] ?? $examTask->order,
        ]);

        return redirect()
            ->back()
            ->with('success', 'Exam task updated successfully.');
    }

    /**
     * Remove the specified exam task.
     * 
     * @param ExamTask $examTask
     * @return RedirectResponse
     */
    public function destroy(ExamTask $examTask): RedirectResponse
    {
        $examTask->delete();

        return redirect()
            ->back()
            ->with('success', 'Exam task deleted successfully.');
    }
}
