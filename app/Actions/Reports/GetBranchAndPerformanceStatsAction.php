<?php

namespace App\Actions\Reports;

use App\Models\Branch;
use App\Models\ExamAttempt;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class GetBranchAndPerformanceStatsAction
{
    public function branchSummary(Carbon $startDate, Carbon $endDate, ?int $branchId, bool $scopeBranch): array
    {
        $branches = Branch::when($scopeBranch, fn ($q) => $q->where('id', $branchId))
            ->orderBy('name')
            ->get(['id', 'name']);

        $incomeByBranch = Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->selectRaw('branch_id, SUM(amount) as total')
            ->groupBy('branch_id')
            ->pluck('total', 'branch_id');

        $expenseByBranch = Expense::whereBetween('expense_date', [$startDate, $endDate])
            ->selectRaw('branch_id, SUM(amount) as total')
            ->groupBy('branch_id')
            ->pluck('total', 'branch_id');

        $studentStats = Student::selectRaw("branch_id, COUNT(*) as student_count, SUM(CASE WHEN balance > 0 THEN balance ELSE 0 END) as pending_total")
            ->groupBy('branch_id')
            ->get()
            ->keyBy('branch_id');

        return $branches->map(function ($b) use ($incomeByBranch, $expenseByBranch, $studentStats) {
            $inc = (float) ($incomeByBranch[$b->id] ?? 0);
            $exp = (float) ($expenseByBranch[$b->id] ?? 0);
            $st = $studentStats->get($b->id);

            return [
                'branch_id' => $b->id,
                'branch_name' => $b->name,
                'income' => $inc,
                'expenses' => $exp,
                'net_profit' => $inc - $exp,
                'student_count' => (int) ($st->student_count ?? 0),
                'pending_balance' => (float) ($st->pending_total ?? 0),
            ];
        })->values()->all();
    }

    public function examAndTrialPerformance(Carbon $startDate, Carbon $endDate, ?int $branchId, bool $scopeBranch): array
    {
        $exams = ExamAttempt::whereBetween('exam_date', [$startDate->toDateString(), $endDate->toDateString()])
            ->when($scopeBranch, fn ($q) => $q->whereHas('student', fn ($sq) => $sq->where('branch_id', $branchId)))
            ->selectRaw("COUNT(*) as total, SUM(CASE WHEN status = 'Passed' THEN 1 ELSE 0 END) as passed, SUM(CASE WHEN status = 'Failed' THEN 1 ELSE 0 END) as failed")
            ->first();

        $totalExams = (int) ($exams->total ?? 0);
        $passedExams = (int) ($exams->passed ?? 0);
        $failedExams = (int) ($exams->failed ?? 0);

        $byCategory = DB::table('student_license_categories as slc')
            ->join('license_categories as lc', 'lc.id', '=', 'slc.license_category_id')
            ->join('students as s', 's.id', '=', 'slc.student_id')
            ->whereBetween('slc.result_date', [$startDate->toDateString(), $endDate->toDateString()])
            ->when($scopeBranch, fn ($q) => $q->where('s.branch_id', $branchId))
            ->selectRaw("lc.letter as code, lc.name as name, SUM(CASE WHEN slc.status = 'pass' THEN 1 ELSE 0 END) as passed, SUM(CASE WHEN slc.status = 'fail' THEN 1 ELSE 0 END) as failed")
            ->groupBy('lc.id', 'lc.letter', 'lc.name')
            ->orderBy('lc.letter')
            ->get()
            ->map(function ($row) {
                $total = (int) $row->passed + (int) $row->failed;
                return [
                    'code' => $row->code,
                    'name' => $row->name,
                    'passed' => (int) $row->passed,
                    'failed' => (int) $row->failed,
                    'total' => $total,
                    'pass_rate' => $total > 0 ? round(($row->passed / $total) * 100, 1) : 0,
                ];
            })->all();

        return [
            'total_exams' => $totalExams,
            'passed' => $passedExams,
            'failed' => $failedExams,
            'pass_rate' => $totalExams > 0 ? round(($passedExams / $totalExams) * 100, 1) : 0,
            'by_category' => $byCategory,
        ];
    }
}
