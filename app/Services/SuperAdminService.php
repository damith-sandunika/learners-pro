<?php

namespace App\Services;

use App\Actions\Dashboard\BuildTimeSeriesChartAction;
use App\Models\Branch;
use App\Models\Payment;
use App\Models\Student;
use Illuminate\Support\Facades\Cache;

class SuperAdminService extends BaseService
{
    public function __construct(private ?BuildTimeSeriesChartAction $chartAction = null)
    {
        $this->chartAction ??= app(BuildTimeSeriesChartAction::class);
    }

    public function getGlobalStats(?int $branchId = null): array
    {
        $tenantKey = function_exists('tenant') && tenant() ? tenant('id') : 'central';
        $key = "t_{$tenantKey}_super_admin_stats_" . ($branchId ?? 'all');

        return Cache::remember($key, now()->addMinutes(3), function () use ($branchId) {
            $branchesQuery = Branch::withoutGlobalScopes();
            $studentsQuery = Student::withoutGlobalScopes();
            $paymentsQuery = Payment::withoutGlobalScopes();
            $todayQuery = Student::withoutGlobalScopes()->whereDate('created_at', today());
            $pendingQuery = Student::withoutGlobalScopes()->where('balance', '>', 0);

            if ($branchId) {
                $branchesQuery->where('id', $branchId);
                $studentsQuery->where('branch_id', $branchId);
                $paymentsQuery->where('branch_id', $branchId);
                $todayQuery->where('branch_id', $branchId);
                $pendingQuery->where('branch_id', $branchId);
            }

            $todayPaymentsQuery = Payment::withoutGlobalScopes()->whereDate('payment_date', today());
            if ($branchId) {
                $todayPaymentsQuery->where('branch_id', $branchId);
            }

            return [
                'total_branches' => $branchesQuery->count(),
                'total_students' => $studentsQuery->count(),
                'total_revenue' => $paymentsQuery->sum('amount') ?? 0,
                'revenue_today' => $todayPaymentsQuery->sum('amount') ?? 0,
                'today_registrations' => $todayQuery->count(),
                'pending_payments' => $pendingQuery->sum('balance') ?? 0,
                'revenue_last_30_days' => $this->chartAction->revenue('last_month', $branchId, true),
                'branch_performance' => $this->getBranchPerformance(),
            ];
        });
    }

    private function getBranchPerformance(): array
    {
        $studentCounts = Student::withoutGlobalScopes()
            ->selectRaw('branch_id, COUNT(*) as total')
            ->groupBy('branch_id')
            ->pluck('total', 'branch_id');

        $monthlyRevenues = Payment::withoutGlobalScopes()
            ->whereYear('payment_date', now()->year)
            ->whereMonth('payment_date', now()->month)
            ->selectRaw('branch_id, SUM(amount) as total')
            ->groupBy('branch_id')
            ->pluck('total', 'branch_id');

        return Branch::withoutGlobalScopes()
            ->get(['id', 'name'])
            ->map(fn ($branch) => [
                'branch_id' => $branch->id,
                'branch_name' => $branch->name,
                'student_count' => (int) ($studentCounts[$branch->id] ?? 0),
                'monthly_revenue' => (float) ($monthlyRevenues[$branch->id] ?? 0),
            ])
            ->sortByDesc('monthly_revenue')
            ->values()
            ->all();
    }

    public function getMonthlyRevenue(): array
    {
        return $this->chartAction->revenue('last_6_months', null, true);
    }

    public function getStudentEnrollments(): array
    {
        return $this->chartAction->enrollments('last_6_months', null, true);
    }

    public function getRevenueByTimeRange(string $timeRange = 'last_week', ?int $branchId = null): array
    {
        $key = "super_admin_rev_{$timeRange}_" . ($branchId ?? 'all');
        return Cache::remember($key, now()->addMinutes(3), fn () => $this->chartAction->revenue($timeRange, $branchId, true));
    }

    public function getStudentEnrollmentsByTimeRange(string $timeRange = 'last_6_months', ?int $branchId = null): array
    {
        $key = "super_admin_enr_{$timeRange}_" . ($branchId ?? 'all');
        return Cache::remember($key, now()->addMinutes(3), fn () => $this->chartAction->enrollments($timeRange, $branchId, true));
    }
}
