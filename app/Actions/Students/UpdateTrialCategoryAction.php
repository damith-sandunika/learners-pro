<?php

namespace App\Actions\Students;

use App\Models\LicenseCategory;
use App\Models\Student;

class UpdateTrialCategoryAction
{
    /**
     * Update trial result for a student's license category and sync Step 4 progression.
     *
     * @throws \RuntimeException
     */
    public function execute(Student $student, LicenseCategory $category, array $input): void
    {
        if (!$student->licenseCategories()->where('license_categories.id', $category->id)->exists()) {
            throw new \RuntimeException('Student is not enrolled in this license category.');
        }

        $status = $input['status'];
        $pivotData = [
            'status' => $status,
            'result_date' => $input['result_date'] ?? now(),
        ];

        if ($status === 'fail' && !empty($input['retake_date'])) {
            $pivotData['status'] = 'pending';
            $pivotData['retake_date'] = $input['retake_date'];
        } elseif ($status === 'pass') {
            $pivotData['retake_date'] = null;
        }

        $student->licenseCategories()->updateExistingPivot($category->id, $pivotData);

        $totalCategories = $student->licenseCategories()->count();
        $passedCategories = $student->licenseCategories()->wherePivot('status', 'pass')->count();
        $allCategoriesPassed = $totalCategories > 0 && $passedCategories === $totalCategories;

        if ($allCategoriesPassed && $student->current_step === 'trial') {
            $student->current_step = 'license_issued';
            $student->save();
        } elseif (!$allCategoriesPassed && $student->current_step === 'license_issued') {
            $student->current_step = 'trial';
            $student->save();
        }
    }
}
