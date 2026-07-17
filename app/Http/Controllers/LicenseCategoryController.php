<?php

namespace App\Http\Controllers;

use App\Models\LicenseCategory;
use App\Models\CategoryTask;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LicenseCategoryController extends Controller
{
    /**
     * Display a listing of license categories.
     * 
     * @return Response
     */
    public function index(): Response
    {
        $categories = LicenseCategory::with('tasks')
            ->orderBy('letter')
            ->get();
        
        // Get exam tasks for the modal
        $examTasks = \App\Models\ExamTask::where('is_active', true)
            ->orderBy('order')
            ->get();

        return Inertia::render('LicenseCategories/Index', [
            'categories' => $categories,
            'examTasks' => $examTasks,
        ]);
    }

    /**
     * Show the form for creating a new license category.
     * 
     * @return Response
     */
    public function create(): Response
    {
        return Inertia::render('LicenseCategories/Create');
    }

    /**
     * Store a newly created license category.
     * 
     * @param Request $request
     * @return RedirectResponse
     */
    public function store(Request $request): RedirectResponse
    {
        try {
            // First validate basic category fields
            $branchId = auth()->user()?->branch_id;
            
            $validated = $request->validate([
                'letter' => [
                    'required', 
                    'string', 
                    'max:10', 
                    \Illuminate\Validation\Rule::unique('license_categories')->where(function ($query) use ($branchId) {
                        return $query->where('branch_id', $branchId);
                    })
                ],
                'name' => ['required', 'string', 'max:191'],
                'description' => ['nullable', 'string'],
                'vehicle_list' => ['nullable', 'string'],
                'tasks' => ['required', 'array'],
                'tasks.*.task_name' => ['nullable', 'string', 'max:191'],
                'tasks.*.description' => ['nullable', 'string'],
            ]);

            // Filter out any empty task names (remove tasks with empty or whitespace-only names)
            $validated['tasks'] = array_values(array_filter($validated['tasks'] ?? [], function($task) {
                return !empty($task['task_name']) && trim($task['task_name']) !== '';
            }));

            // Validate that at least one valid task remains after filtering
            if (count($validated['tasks']) === 0) {
                return redirect()
                    ->back()
                    ->withErrors(['tasks' => 'At least one task with a name is required. Please add at least one task and ensure it has a name.'])
                    ->withInput();
            }
            
            // Additional validation: ensure all remaining tasks have valid task_name
            foreach ($validated['tasks'] as $index => $task) {
                if (empty($task['task_name']) || strlen(trim($task['task_name'])) === 0 || strlen(trim($task['task_name'])) > 191) {
                    return redirect()
                        ->back()
                        ->withErrors(['tasks' => "Task #" . ($index + 1) . " has an invalid name. Task names must be between 1 and 191 characters."])
                        ->withInput();
                }
            }

            // Use database transaction to ensure data integrity
            DB::beginTransaction();
            
            try {
                // Create the license category first
                $category = LicenseCategory::create([
                    'letter' => $validated['letter'],
                    'name' => $validated['name'],
                    'description' => $validated['description'] ?? null,
                    'vehicle_list' => $validated['vehicle_list'] ?? null,
                ]);

                // Loop through the tasks array and create each task
                $orderIndex = 0;
                foreach ($validated['tasks'] as $taskData) {
                    CategoryTask::create([
                        'category_id' => $category->id,
                        'task_name' => trim($taskData['task_name']),
                        'description' => !empty($taskData['description']) ? trim($taskData['description']) : null,
                        'order' => $orderIndex++,
                    ]);
                }

                // Commit the transaction
                DB::commit();

                return redirect()
                    ->route('license-categories.index')
                    ->with('success', 'License category created successfully.');
            } catch (\Exception $e) {
                // Rollback the transaction on any error
                DB::rollBack();
                throw $e;
            }
        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()
                ->back()
                ->withErrors($e->errors())
                ->withInput();
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withErrors(['error' => 'Failed to save category: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Display the specified license category.
     * 
     * @param LicenseCategory $licenseCategory
     * @return Response
     */
    public function show(LicenseCategory $licenseCategory): Response
    {
        $licenseCategory->load('tasks');

        return Inertia::render('LicenseCategories/Show', [
            'category' => $licenseCategory,
        ]);
    }

    /**
     * Show the form for editing the specified license category.
     * 
     * @param LicenseCategory $licenseCategory
     * @return Response
     */
    public function edit(LicenseCategory $licenseCategory): Response
    {
        $licenseCategory->load('tasks');

        return Inertia::render('LicenseCategories/Edit', [
            'category' => $licenseCategory,
        ]);
    }

    /**
     * Update the specified license category.
     * 
     * @param Request $request
     * @param LicenseCategory $licenseCategory
     * @return RedirectResponse
     */
    public function update(Request $request, LicenseCategory $licenseCategory): RedirectResponse
    {
        try {
            // First validate basic category fields
            $branchId = auth()->user()?->branch_id;
            
            $validated = $request->validate([
                'letter' => [
                    'required', 
                    'string', 
                    'max:10', 
                    \Illuminate\Validation\Rule::unique('license_categories')->ignore($licenseCategory->id)->where(function ($query) use ($branchId) {
                        return $query->where('branch_id', $branchId);
                    })
                ],
                'name' => ['required', 'string', 'max:191'],
                'description' => ['nullable', 'string'],
                'vehicle_list' => ['nullable', 'string'],
                'tasks' => ['required', 'array', 'min:1'],
                'tasks.*.id' => ['nullable', 'integer', 'exists:category_tasks,id'],
                'tasks.*.task_name' => ['nullable', 'string', 'max:191'],
                'tasks.*.description' => ['nullable', 'string'],
            ]);

            // Filter out any empty task names
            $validated['tasks'] = array_values(array_filter($validated['tasks'] ?? [], function($task) {
                return !empty($task['task_name']) && trim($task['task_name']) !== '';
            }));

            // Validate that at least one valid task remains
            if (count($validated['tasks']) === 0) {
                return redirect()
                    ->back()
                    ->withErrors(['tasks' => 'At least one task with a name is required.'])
                    ->withInput();
            }

            // Use database transaction to ensure data integrity
            DB::beginTransaction();
            
            try {
                // Update the license category
                $licenseCategory->update([
                    'letter' => $validated['letter'],
                    'name' => $validated['name'],
                    'description' => $validated['description'] ?? null,
                    'vehicle_list' => $validated['vehicle_list'] ?? null,
                ]);

                // Update tasks
                $existingTaskIds = [];
                
                foreach ($validated['tasks'] as $index => $taskData) {
                    if (isset($taskData['id'])) {
                        // Update existing task
                        CategoryTask::where('id', $taskData['id'])->update([
                            'task_name' => trim($taskData['task_name']),
                            'description' => !empty($taskData['description']) ? trim($taskData['description']) : null,
                            'order' => $index,
                        ]);
                        $existingTaskIds[] = $taskData['id'];
                    } else {
                        // Create new task
                        $newTask = CategoryTask::create([
                            'category_id' => $licenseCategory->id,
                            'task_name' => trim($taskData['task_name']),
                            'description' => !empty($taskData['description']) ? trim($taskData['description']) : null,
                            'order' => $index,
                        ]);
                        $existingTaskIds[] = $newTask->id;
                    }
                }

                // Delete tasks that were removed
                CategoryTask::where('category_id', $licenseCategory->id)
                    ->whereNotIn('id', $existingTaskIds)
                    ->delete();

                // Commit the transaction
                DB::commit();

                return redirect()
                    ->route('license-categories.index')
                    ->with('success', 'License category updated successfully.');
            } catch (\Exception $e) {
                // Rollback the transaction on any error
                DB::rollBack();
                throw $e;
            }
        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()
                ->back()
                ->withErrors($e->errors())
                ->withInput();
        } catch (\Exception $e) {
            return redirect()
                ->back()
                ->withErrors(['error' => 'Failed to update category: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Remove the specified license category.
     * 
     * @param LicenseCategory $licenseCategory
     * @return RedirectResponse
     */
    public function destroy(LicenseCategory $licenseCategory): RedirectResponse
    {
        $licenseCategory->delete();

        return redirect()
            ->route('license-categories.index')
            ->with('success', 'License category deleted successfully.');
    }
}
