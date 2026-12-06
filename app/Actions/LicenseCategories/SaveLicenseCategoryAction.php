<?php

namespace App\Actions\LicenseCategories;

use App\Models\CategoryTask;
use App\Models\LicenseCategory;
use Illuminate\Support\Facades\DB;

class SaveLicenseCategoryAction
{
    public function create(array $validated): LicenseCategory
    {
        return DB::transaction(function () use ($validated) {
            $category = LicenseCategory::create([
                'letter' => $validated['letter'],
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'vehicle_list' => $validated['vehicle_list'] ?? null,
            ]);

            foreach ($validated['tasks'] as $index => $taskData) {
                CategoryTask::create([
                    'category_id' => $category->id,
                    'task_name' => trim($taskData['task_name']),
                    'description' => !empty($taskData['description']) ? trim($taskData['description']) : null,
                    'order' => $index,
                ]);
            }

            return $category;
        });
    }

    public function update(LicenseCategory $licenseCategory, array $validated): LicenseCategory
    {
        return DB::transaction(function () use ($licenseCategory, $validated) {
            $licenseCategory->update([
                'letter' => $validated['letter'],
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
                'vehicle_list' => $validated['vehicle_list'] ?? null,
            ]);

            $existingTaskIds = [];
            foreach ($validated['tasks'] as $index => $taskData) {
                $payload = [
                    'task_name' => trim($taskData['task_name']),
                    'description' => !empty($taskData['description']) ? trim($taskData['description']) : null,
                    'order' => $index,
                ];

                if (!empty($taskData['id'])) {
                    CategoryTask::where('id', $taskData['id'])
                        ->where('category_id', $licenseCategory->id)
                        ->update($payload);
                    $existingTaskIds[] = $taskData['id'];
                } else {
                    $newTask = CategoryTask::create(array_merge($payload, ['category_id' => $licenseCategory->id]));
                    $existingTaskIds[] = $newTask->id;
                }
            }

            CategoryTask::where('category_id', $licenseCategory->id)
                ->whereNotIn('id', $existingTaskIds)
                ->delete();

            return $licenseCategory->fresh('tasks');
        });
    }
}
