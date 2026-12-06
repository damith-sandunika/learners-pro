<?php

namespace App\Actions\Reports;

use App\Models\Branch;
use App\Models\LicenseCategory;
use App\Models\Student;
use Carbon\Carbon;

class GenerateDsr05Action
{
    public function execute(array $filters, bool $preview = false): array
    {
        $user = auth()->user();

        if (empty($filters['trial_date'])) {
            return [
                'students' => collect([]),
                'summary' => [],
                'trial_date' => null,
                'branch' => null,
                'generated_at' => now(),
            ];
        }

        $trialDate = $filters['trial_date'];
        $categoryFilter = function ($q) use ($trialDate) {
            $q->whereDate('student_license_categories.result_date', $trialDate)
              ->whereIn('student_license_categories.status', ['pass', 'fail']);
        };

        $query = Student::whereHas('licenseCategories', $categoryFilter)
            ->with(['licenseCategories' => $categoryFilter]);

        if (!empty($filters['branch_id'])) {
            $query->where('branch_id', $filters['branch_id']);
        } elseif ($user && !$user->isSaasAdmin() && !$user->isOwner()) {
            $query->where('branch_id', $user->branch_id);
        }

        $tableData = [];
        $byCategory = [];

        $query->chunk(200, function ($students) use (&$tableData, &$byCategory, $trialDate) {
            foreach ($students as $student) {
                $passed = [];
                $failed = [];
                foreach ($student->licenseCategories as $category) {
                    $rd = $category->pivot->result_date ?? null;
                    if (!$rd || Carbon::parse($rd)->format('Y-m-d') !== $trialDate || !$category->letter) {
                        continue;
                    }
                    $letter = $category->letter;
                    $byCategory[$letter] ??= ['pass' => 0, 'fail' => 0];

                    if (($category->pivot->status ?? '') === 'pass') {
                        $passed[] = $letter;
                        $byCategory[$letter]['pass']++;
                    } elseif (($category->pivot->status ?? '') === 'fail') {
                        $failed[] = $letter;
                        $byCategory[$letter]['fail']++;
                    }
                }

                if ($passed || $failed) {
                    $tableData[] = [
                        'index_number' => $student->index_number ?? '-',
                        'name' => $student->full_name ?? '-',
                        'passed_categories' => implode(', ', $passed),
                        'failed_categories' => implode(', ', $failed),
                    ];
                }
            }
        });

        if ($preview) {
            $tableData = array_slice($tableData, 0, 15);
        }

        $summary = [];
        foreach (LicenseCategory::orderBy('letter')->get() as $cat) {
            $pass = $byCategory[$cat->letter]['pass'] ?? 0;
            $fail = $byCategory[$cat->letter]['fail'] ?? 0;
            $total = $pass + $fail;
            if ($total > 0) {
                $summary[] = [
                    'category_code' => $cat->letter,
                    'category_name' => $cat->name,
                    'pass_count' => $pass,
                    'pass_percentage' => round(($pass / $total) * 100, 2),
                    'fail_count' => $fail,
                    'fail_percentage' => round(($fail / $total) * 100, 2),
                    'total' => $total,
                ];
            }
        }

        $branch = !empty($filters['branch_id'])
            ? Branch::find($filters['branch_id'])
            : (($user && !$user->isSaasAdmin()) ? $user->branch : null);

        return [
            'students' => collect($tableData),
            'summary' => $summary,
            'trial_date' => $filters['trial_date'],
            'branch' => $branch,
            'generated_at' => now(),
        ];
    }
}
