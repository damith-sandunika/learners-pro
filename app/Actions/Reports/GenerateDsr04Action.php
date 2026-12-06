<?php

namespace App\Actions\Reports;

use App\Models\Branch;
use App\Models\ExamAttempt;

class GenerateDsr04Action
{
    public function execute(array $filters, bool $preview = false): array
    {
        $user = auth()->user();

        if (empty($filters['exam_date'])) {
            return [
                'students' => collect([]),
                'summary' => [
                    'total_candidates' => 0,
                    'pass_count' => 0,
                    'fail_count' => 0,
                    'pass_percentage' => 0,
                    'fail_percentage' => 0,
                ],
                'exam_date' => null,
                'branch' => null,
                'generated_at' => now(),
            ];
        }

        $query = ExamAttempt::whereDate('exam_date', $filters['exam_date'])
            ->with(['student:id,branch_id,index_number,full_name']);

        if (!empty($filters['branch_id'])) {
            $query->whereHas('student', fn ($q) => $q->where('branch_id', $filters['branch_id']));
        } elseif ($user && !$user->isSaasAdmin() && !$user->isOwner()) {
            $query->whereHas('student', fn ($q) => $q->where('branch_id', $user->branch_id));
        }

        $rows = [];
        $query->chunk(200, function ($attempts) use (&$rows) {
            foreach ($attempts as $attempt) {
                if ($attempt->student) {
                    $rows[] = [
                        'index_number' => $attempt->student->index_number ?? '-',
                        'full_name' => $attempt->student->full_name ?? '-',
                        'result' => $attempt->status ?? 'Pending',
                    ];
                }
            }
        });

        $tableData = collect($rows)->sortBy('full_name')->values();
        $totalCandidates = $tableData->count();
        $passCount = $tableData->where('result', 'Passed')->count();
        $failCount = $tableData->where('result', 'Failed')->count();

        if ($preview) {
            $tableData = $tableData->take(15)->values();
        }

        $branch = !empty($filters['branch_id'])
            ? Branch::find($filters['branch_id'])
            : (($user && !$user->isSaasAdmin()) ? $user->branch : null);

        return [
            'students' => $tableData,
            'summary' => [
                'total_candidates' => $totalCandidates,
                'pass_count' => $passCount,
                'fail_count' => $failCount,
                'pass_percentage' => $totalCandidates > 0 ? round(($passCount / $totalCandidates) * 100, 2) : 0,
                'fail_percentage' => $totalCandidates > 0 ? round(($failCount / $totalCandidates) * 100, 2) : 0,
            ],
            'exam_date' => $filters['exam_date'],
            'branch' => $branch,
            'generated_at' => now(),
        ];
    }
}
