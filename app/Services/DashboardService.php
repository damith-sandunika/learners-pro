<?php

namespace App\Services;

use App\Actions\Dashboard\BuildTimeSeriesChartAction;
use App\Models\Payment;
use App\Models\PracticalSession;
use App\Models\Student;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

class DashboardService extends BaseService
{
    public function __construct(private ?BuildTimeSeriesChartAction $chartAction = null)
    {
        $this->chartAction ??= app(BuildTimeSeriesChartAction::class);
    }

    public function getDashboardStats(?string $timeRange = null): array
    {
        $user = $this->getUser();
        $tenantKey = function_exists('tenant') && tenant() ? tenant('id') : 'central';
        $branchKey = $user?->branch_id ?? 'global';
        $rangeKey = $timeRange ?? 'month';

        return Cache::remember("t_{$tenantKey}_dashboard_stats_{$branchKey}_{$rangeKey}", now()->addMinutes(3), function () use ($timeRange) {
            [$startDate, $endDate] = $this->resolveDateRange($timeRange);

            $revenue = Payment::whereBetween('payment_date', [$startDate->toDateString(), $endDate->toDateString()])->sum('amount') ?? 0;
            $cashRevenue = Payment::whereBetween('payment_date', [$startDate->toDateString(), $endDate->toDateString()])
                ->where('payment_method', 'cash')->sum('amount') ?? 0;

            $expenses = app(ExpenseService::class)->getTotalExpenses($startDate, $endDate);

            return [
                'total_students' => $this->getTotalStudents(),
                'total_staff' => $this->getTotalStaff(),
                'revenue_today' => $this->getRevenueToday(),
                'revenue_this_month' => $this->getRevenueThisMonth(),
                'pending_payments_total' => $this->getPendingPaymentsTotal(),
                'upcoming_sessions_24h' => $this->getUpcomingSessions24h(),
                'revenue_last_7_days' => $this->getRevenueLast7Days(),
                'recent_students' => $this->getRecentStudents(5),
                'recent_payments' => $this->getRecentPayments(5),
                'total_expenses' => $expenses,
                'net_profit' => $revenue - $expenses,
                'cash_balance' => $cashRevenue - $expenses,
                'time_range' => $timeRange,
            ];
        });
    }

    public function getTotalStaff(): int
    {
        $user = auth()->user();
        return User::where('role', '!=', 'student')
            ->when($user && !$user->isSaasAdmin(), fn ($q) => $q->where('branch_id', $user->branch_id))
            ->count();
    }

    public function getExpiringSoonVehicles(): Collection
    {
        return app(VehicleService::class)->getExpiringSoonVehicles(14);
    }

    public function getTotalStudents(): int
    {
        return Student::count();
    }

    public function getRevenueToday(): float
    {
        return (float) (Payment::whereDate('payment_date', today())->sum('amount') ?? 0);
    }

    public function getRevenueThisMonth(): float
    {
        return (float) (Payment::whereYear('payment_date', now()->year)
            ->whereMonth('payment_date', now()->month)
            ->sum('amount') ?? 0);
    }

    public function getPendingPaymentsTotal(): float
    {
        return (float) (Student::where('balance', '>', 0)->sum('balance') ?? 0);
    }

    public function getUpcomingSessions24h(): Collection
    {
        $now = now();
        return PracticalSession::where('status', 'Scheduled')
            ->whereBetween('session_date', [$now->toDateString(), $now->copy()->addHours(24)->toDateString()])
            ->with(['student', 'vehicle', 'instructor'])
            ->orderBy('session_date')
            ->orderBy('start_time')
            ->get();
    }

    public function getRevenueLast7Days(): array
    {
        return $this->chartAction->revenue('last_week');
    }

    public function getRecentStudents(int $limit = 5): Collection
    {
        return Student::with('branch')->orderBy('created_at', 'desc')->limit($limit)->get();
    }

    public function getRecentPayments(int $limit = 5): Collection
    {
        return Payment::with(['student', 'branch'])
            ->orderBy('payment_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    public function getMonthlyRevenue(): array
    {
        return $this->chartAction->revenue('last_6_months');
    }

    public function getStudentEnrollments(): array
    {
        return $this->chartAction->enrollments('last_6_months');
    }

    public function getRevenueByTimeRange(string $timeRange = 'last_week'): array
    {
        $branchKey = $this->getUser()?->branch_id ?? 'global';
        return Cache::remember("dashboard_rev_{$branchKey}_{$timeRange}", now()->addMinutes(3), fn () => $this->chartAction->revenue($timeRange));
    }

    public function getStudentEnrollmentsByTimeRange(string $timeRange = 'last_6_months'): array
    {
        $branchKey = $this->getUser()?->branch_id ?? 'global';
        return Cache::remember("dashboard_enr_{$branchKey}_{$timeRange}", now()->addMinutes(3), fn () => $this->chartAction->enrollments($timeRange));
    }

    private function resolveDateRange(?string $timeRange): array
    {
        $now = Carbon::now();
        return match ($timeRange) {
            'today' => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
            'yesterday' => [$now->copy()->subDay()->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'last_week' => [$now->copy()->subDays(6)->startOfDay(), $now->copy()->endOfDay()],
            'last_month' => [$now->copy()->subDays(29)->startOfDay(), $now->copy()->endOfDay()],
            'last_6_months' => [$now->copy()->subMonths(6)->startOfMonth(), $now->copy()->endOfMonth()],
            'last_year' => [$now->copy()->subYear()->startOfMonth(), $now->copy()->endOfMonth()],
            default => [$now->copy()->startOfMonth(), $now->copy()->endOfMonth()],
        };
    }
}
