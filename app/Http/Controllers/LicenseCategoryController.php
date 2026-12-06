<?php

namespace App\Http\Controllers;

use App\Actions\LicenseCategories\SaveLicenseCategoryAction;
use App\Models\ExamTask;
use App\Models\LicenseCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LicenseCategoryController extends Controller
{
    public function __construct(private SaveLicenseCategoryAction $saveAction) {}

    public function index(): Response
    {
        return Inertia::render('LicenseCategories/Index', [
            'categories' => LicenseCategory::with('tasks')->orderBy('letter')->get(),
            'examTasks' => ExamTask::where('is_active', true)->orderBy('order')->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('LicenseCategories/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateCategory($request);
        if (count($validated['tasks']) === 0) {
            return redirect()->back()->withErrors(['tasks' => 'At least one task with a name is required.'])->withInput();
        }

        try {
            $this->saveAction->create($validated);
            return redirect()->route('license-categories.index')->with('success', 'License category created successfully.');
        } catch (\Exception $e) {
            Log::error('License category create failed', ['error' => $e->getMessage()]);
            return redirect()->back()->withErrors(['error' => 'Failed to save category.'])->withInput();
        }
    }

    public function show(LicenseCategory $licenseCategory): Response
    {
        return Inertia::render('LicenseCategories/Show', ['category' => $licenseCategory->load('tasks')]);
    }

    public function edit(LicenseCategory $licenseCategory): Response
    {
        return Inertia::render('LicenseCategories/Edit', ['category' => $licenseCategory->load('tasks')]);
    }

    public function update(Request $request, LicenseCategory $licenseCategory): RedirectResponse
    {
        $validated = $this->validateCategory($request, $licenseCategory->id);
        if (count($validated['tasks']) === 0) {
            return redirect()->back()->withErrors(['tasks' => 'At least one task with a name is required.'])->withInput();
        }

        try {
            $this->saveAction->update($licenseCategory, $validated);
            return redirect()->route('license-categories.index')->with('success', 'License category updated successfully.');
        } catch (\Exception $e) {
            Log::error('License category update failed', ['category_id' => $licenseCategory->id, 'error' => $e->getMessage()]);
            return redirect()->back()->withErrors(['error' => 'Failed to update category.'])->withInput();
        }
    }

    public function destroy(LicenseCategory $licenseCategory): RedirectResponse
    {
        try {
            $licenseCategory->delete();
            return redirect()->route('license-categories.index')->with('success', 'License category deleted successfully.');
        } catch (\Exception $e) {
            Log::error('License category delete failed', ['category_id' => $licenseCategory->id, 'error' => $e->getMessage()]);
            return redirect()->back()->with('error', 'Failed to delete license category.');
        }
    }

    private function validateCategory(Request $request, ?int $ignoreId = null): array
    {
        $branchId = auth()->user()?->branch_id;
        $uniqueRule = Rule::unique('license_categories')->where(fn ($q) => $q->where('branch_id', $branchId));
        if ($ignoreId) {
            $uniqueRule->ignore($ignoreId);
        }

        $validated = $request->validate([
            'letter' => ['required', 'string', 'max:10', $uniqueRule],
            'name' => ['required', 'string', 'max:191'],
            'description' => ['nullable', 'string'],
            'vehicle_list' => ['nullable', 'string'],
            'tasks' => ['required', 'array', 'min:1'],
            'tasks.*.id' => ['nullable', 'integer', 'exists:category_tasks,id'],
            'tasks.*.task_name' => ['nullable', 'string', 'max:191'],
            'tasks.*.description' => ['nullable', 'string'],
        ]);

        $validated['tasks'] = array_values(array_filter(
            $validated['tasks'] ?? [],
            fn ($task) => !empty($task['task_name']) && trim($task['task_name']) !== ''
        ));

        return $validated;
    }
}
