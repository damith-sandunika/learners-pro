<?php

namespace App\Actions\Students;

use App\Models\ChangeLog;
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
        $resultDate = $input['result_date'] ?? now()->toDateString();
        $recordedBy = auth()->user()?->name ?? 'System';

        $pivotData = [
            'status' => $status,
            'result_date' => $resultDate,
        ];

        if ($status === 'fail' && !empty($input['retake_date'])) {
            $pivotData['status'] = 'pending';
            $pivotData['retake_date'] = $input['retake_date'];
        } elseif ($status === 'pass') {
            $pivotData['retake_date'] = null;
        }

        $student->licenseCategories()->updateExistingPivot($category->id, $pivotData);

        ChangeLog::record(
            $student->branch_id,
            'trial_results',
            $student->id,
            trim(($student->index_number ? $student->index_number . ' - ' : '') . $student->full_name),
            $status === 'fail' ? 'failed' : 'passed',
            "Practical Trial ({$category->letter} - {$category->name}) marked " . ucfirst($status),
            null,
            [
                'type' => 'Practical Trial',
                'category_id' => $category->id,
                'category' => "{$category->letter} - {$category->name}",
                'status' => ucfirst($status),
                'date' => $resultDate,
                'retake_date' => $input['retake_date'] ?? null,
                'recorded_by' => $recordedBy,
            ]
        );

        $totalCategories = $student->licenseCategories()->count();
        $passedCategories = $student->licenseCategories()->wherePivot('status', 'pass')->count();
        $allCategoriesPassed = $totalCategories > 0 && $passedCategories === $totalCategories;

        if ($allCategoriesPassed && $student->current_step === 'trial') {
            $student->current_step = 'license_issued';
            $student->trial_status = 'Passed';
            $student->save();
        } elseif (!$allCategoriesPassed && $student->current_step === 'license_issued') {
            $student->current_step = 'trial';
            $student->trial_status = 'Failed';
            $student->save();
        } elseif ($status === 'fail') {
            $student->trial_status = 'Failed';
            $student->save();
        }
    }
}
