<?php

namespace App\Actions\ExamTrial;

use App\Models\ChangeLog;
use App\Models\LicenseCategory;
use App\Models\Student;

class RecordTrialResultAction
{
    public function execute(Student $student, array $categoryResults, string $date): void
    {
        $recordedBy = auth()->user()?->name ?? 'System';

        foreach ($categoryResults as $catResult) {
            $status = $catResult['status'];
            if ($status === 'pending') {
                continue;
            }

            $pivotData = [
                'status' => $status,
                'result_date' => $date,
            ];
            if ($status === 'pass') {
                $pivotData['retake_date'] = null;
            }

            $student->licenseCategories()->updateExistingPivot($catResult['category_id'], $pivotData);

            $category = LicenseCategory::find($catResult['category_id']);
            $catLabel = $category ? "{$category->letter} - {$category->name}" : "Category #{$catResult['category_id']}";

            ChangeLog::record(
                $student->branch_id,
                'trial_results',
                $student->id,
                trim(($student->index_number ? $student->index_number . ' - ' : '') . $student->full_name),
                $status === 'fail' ? 'failed' : 'passed',
                "Practical Trial ({$catLabel}) marked " . ucfirst($status),
                null,
                [
                    'type' => 'Practical Trial',
                    'category_id' => $catResult['category_id'],
                    'category' => $catLabel,
                    'status' => ucfirst($status),
                    'date' => $date,
                    'recorded_by' => $recordedBy,
                ]
            );
        }

        $totalCategories = $student->licenseCategories()->count();
        $passedCategories = $student->licenseCategories()->wherePivot('status', 'pass')->count();
        $allPassed = $totalCategories > 0 && $passedCategories === $totalCategories;

        if ($allPassed && $student->current_step === 'trial') {
            $student->current_step = 'license_issued';
            $student->trial_status = 'Passed';
        } elseif (!$allPassed && $student->current_step === 'license_issued') {
            $student->current_step = 'trial';
            $student->trial_status = 'Failed';
        } elseif (!$allPassed && $student->licenseCategories()->wherePivot('status', 'fail')->exists()) {
            $student->trial_status = 'Failed';
        }

        $student->save();
    }
}
