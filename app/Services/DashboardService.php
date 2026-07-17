<?php

namespace App\Services;

use App\Models\Expense;
use App\Models\Payment;
use App\Models\PracticalSession;
use App\Models\Student;
use App\Services\ExpenseService;
use App\Services\VehicleService;
use Carbon\Carbon;
use Illuminate\Support\Collection;

/**
 * Dashboard Service
 * 
 * Handles all dashboard analytics and statistics calculations.
 * All queries are automatically filtered by branch_id via Global Scope.
 * 
 * @package App\Services
 */
class DashboardService extends BaseService
{
    /**
     * Get dashboard statistics.
     * 
     * Calculates total students, revenue, pending payments, and upcoming sessions.
     * All data is automatically filtered by the user's branch_id via Global Scope.
     * 
     * @return array<string, mixed>
     */
    public function getDashboardStats(?string $timeRange = null): array
    {
        $user = $this->getUser();

        // Calculate time range for expenses (default to current month)
        $startDate = null;
        $endDate = null;

        if ($timeRange) {
            $now = Carbon::now();
            switch ($timeRange) {
                case 'today':
                    $startDate = $now->copy()->startOfDay();
                    $endDate = $now->copy()->endOfDay();
                    break;
                case 'yesterday':
                    $yesterday = $now->copy()->subDay();
                    $startDate = $yesterday->copy()->startOfDay();
                    $endDate = $yesterday->copy()->endOfDay();
                    break;
                case 'last_week':
                    $startDate = $now->copy()->subDays(6)->startOfDay();
                    $endDate = $now->copy()->endOfDay();
                    break;
                case 'last_month':
                    $startDate = $now->copy()->subDays(29)->startOfDay();
                    $endDate = $now->copy()->endOfDay();
                    break;
                case 'last_6_months':
                    $startDate = $now->copy()->subMonths(6)->startOfMonth();
                    $endDate = $now->copy()->endOfMonth();
                    break;
                case 'last_year':
                    $startDate = $now->copy()->subYear()->startOfMonth();
                    $endDate = $now->copy()->endOfMonth();
                    break;
            }
        } else {
            // Default to current month
            $startDate = Carbon::now()->startOfMonth();
            $endDate = Carbon::now()->endOfMonth();
        }

        // Get revenue for the same time range
        $revenue = 0;
        $cashRevenue = 0;
        if ($startDate && $endDate) {
            $revenue = Payment::whereBetween('payment_date', [
                $startDate->toDateString(),
                $endDate->toDateString()
            ])->sum('amount') ?? 0;
            
            $cashRevenue = Payment::whereBetween('payment_date', [
                $startDate->toDateString(),
                $endDate->toDateString()
            ])->where('payment_method', 'cash')->sum('amount') ?? 0;
        }

        // Get expenses for the same time range
        $expenseService = app(ExpenseService::class);
        $expenses = $expenseService->getTotalExpenses($startDate, $endDate);

        // Calculate cash balance (Total Balance = Cash Revenue - Expenses)
        $cashBalance = $cashRevenue - $expenses;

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
            'net_profit' => $revenue - $expenses, // Kept for fallback
            'cash_balance' => $cashBalance,
            'time_range' => $timeRange,
        ];
    }

    /**
     * Get total staff count.
     * 
     * @return int
     */
    public function getTotalStaff(): int
    {
        $query = \App\Models\User::where('role', '!=', 'student');
        
        $user = auth()->user();
        if ($user && !$user->isSuperAdmin()) {
            $query->where('branch_id', $user->branch_id);
        }
        
        return $query->count();
    }

    /**
     * Get expiring soon vehicles for dashboard alerts.
     * 
     * Returns vehicles with documents expiring within 14 days.
     * Global Scope automatically filters by branch_id.
     * 
     * @return Collection
     */
    public function getExpiringSoonVehicles(): Collection
    {
        $vehicleService = app(VehicleService::class);
        return $vehicleService->getExpiringSoonVehicles(14);
    }

    /**
     * Get total students count.
     * 
     * Global Scope automatically filters by branch_id.
     * 
     * @return int
     */
    public function getTotalStudents(): int
    {
        return Student::count();
    }

    /**
     * Get revenue for today.
     * 
     * Sums all payments made today, filtered by branch_id.
     * 
     * @return float
     */
    public function getRevenueToday(): float
    {
        return Payment::whereDate('payment_date', today())
            ->sum('amount') ?? 0;
    }

    /**
     * Get revenue for this month.
     * 
     * Sums all payments made in the current month, filtered by branch_id.
     * 
     * @return float
     */
    public function getRevenueThisMonth(): float
    {
        return Payment::whereYear('payment_date', now()->year)
            ->whereMonth('payment_date', now()->month)
            ->sum('amount') ?? 0;
    }

    /**
     * Get total pending payments.
     * 
     * Calculates the sum of all outstanding balances (student.balance > 0).
     * 
     * @return float
     */
    public function getPendingPaymentsTotal(): float
    {
        return Student::where('balance', '>', 0)
            ->sum('balance') ?? 0;
    }

    /**
     * Get upcoming sessions in the next 24 hours.
     * 
     * Returns sessions scheduled within the next 24 hours.
     * 
     * @return Collection
     */
    public function getUpcomingSessions24h(): Collection
    {
        $now = now();
        $next24h = $now->copy()->addHours(24);

        return PracticalSession::where('status', 'Scheduled')
            ->where('session_date', '>=', $now->toDateString())
            ->where('session_date', '<=', $next24h->toDateString())
            ->with(['student', 'vehicle', 'instructor'])
            ->orderBy('session_date', 'asc')
            ->orderBy('start_time', 'asc')
            ->get();
    }

    /**
     * Get revenue for the last 7 days.
     * 
     * Returns daily revenue totals for the past 7 days.
     * 
     * @return array<int, array<string, mixed>>
     */
    public function getRevenueLast7Days(): array
    {
        $data = [];
        $today = now();

        for ($i = 6; $i >= 0; $i--) {
            $date = $today->copy()->subDays($i);
            $revenue = Payment::whereDate('payment_date', $date->toDateString())
                ->sum('amount') ?? 0;

            $data[] = [
                'date' => $date->format('Y-m-d'),
                'day' => $date->format('D'),
                'revenue' => (float) $revenue,
            ];
        }

        return $data;
    }

    /**
     * Get recent students.
     * 
     * Returns the most recently registered students.
     * 
     * @param int $limit
     * @return Collection
     */
    public function getRecentStudents(int $limit = 5): Collection
    {
        return Student::with('branch')
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    /**
     * Get recent payments.
     * 
     * Returns the most recently recorded payments.
     * 
     * @param int $limit
     * @return Collection
     */
    public function getRecentPayments(int $limit = 5): Collection
    {
        return Payment::with(['student', 'branch'])
            ->orderBy('payment_date', 'desc')
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    /**
     * Get monthly revenue for the last 6 months.
     * 
     * Returns revenue grouped by month for chart display.
     * 
     * @return array<int, array<string, mixed>>
     */
    public function getMonthlyRevenue(): array
    {
        $data = [];
        $today = Carbon::now();

        for ($i = 5; $i >= 0; $i--) {
            $month = $today->copy()->subMonths($i);
            $startOfMonth = $month->copy()->startOfMonth();
            $endOfMonth = $month->copy()->endOfMonth();

            $revenue = Payment::whereBetween('payment_date', [$startOfMonth->toDateString(), $endOfMonth->toDateString()])
                ->sum('amount') ?? 0;

            $data[] = [
                'month' => $month->format('M Y'),
                'monthShort' => $month->format('M'),
                'year' => $month->format('Y'),
                'revenue' => (float) $revenue,
            ];
        }

        return $data;
    }

    /**
     * Get student enrollments per month for the last 6 months.
     * 
     * Returns count of new students enrolled each month.
     * 
     * @return array<int, array<string, mixed>>
     */
    public function getStudentEnrollments(): array
    {
        $data = [];
        $today = Carbon::now();

        for ($i = 5; $i >= 0; $i--) {
            $month = $today->copy()->subMonths($i);
            $startOfMonth = $month->copy()->startOfMonth();
            $endOfMonth = $month->copy()->endOfMonth();

            $enrollments = Student::whereBetween('created_at', [$startOfMonth->toDateTimeString(), $endOfMonth->toDateTimeString()])
                ->count();

            $data[] = [
                'month' => $month->format('M Y'),
                'monthShort' => $month->format('M'),
                'year' => $month->format('Y'),
                'enrollments' => (int) $enrollments,
            ];
        }

        return $data;
    }

    /**
     * Get revenue data by time range.
     * 
     * Supports: today, yesterday, last_week, last_month, last_6_months, last_year
     * Groups data by hour for today/yesterday, by date for week/month, by month for year
     * All queries are automatically filtered by branch_id via Global Scope.
     * 
     * @param string $timeRange One of: today, yesterday, last_week, last_month, last_6_months, last_year
     * @return array<int, array<string, mixed>>
     */
    public function getRevenueByTimeRange(string $timeRange = 'last_week'): array
    {
        $data = [];
        $now = Carbon::now();

        switch ($timeRange) {
            case 'today':
                $startOfDay = $now->copy()->startOfDay();
                for ($hour = 0; $hour < 24; $hour++) {
                    $hourStart = $startOfDay->copy()->addHours($hour);
                    $hourEnd = $hourStart->copy()->addHour()->subSecond();

                    $revenue = Payment::whereDate('payment_date', $now->toDateString())
                        ->whereBetween('created_at', [
                            $hourStart->toDateTimeString(),
                            $hourEnd->toDateTimeString()
                        ])->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $hourStart->format('g A'),
                        'date' => $hourStart->format('Y-m-d H:i:s'),
                        'hour' => $hour,
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            case 'yesterday':
                $yesterday = $now->copy()->subDay();
                $startOfYesterday = $yesterday->copy()->startOfDay();

                for ($hour = 0; $hour < 24; $hour++) {
                    $hourStart = $startOfYesterday->copy()->addHours($hour);
                    $hourEnd = $hourStart->copy()->addHour()->subSecond();

                    $revenue = Payment::whereDate('payment_date', $yesterday->toDateString())
                        ->whereBetween('created_at', [
                            $hourStart->toDateTimeString(),
                            $hourEnd->toDateTimeString()
                        ])->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $hourStart->format('g A'),
                        'date' => $hourStart->format('Y-m-d H:i:s'),
                        'hour' => $hour,
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            case 'last_week':
                for ($i = 6; $i >= 0; $i--) {
                    $date = $now->copy()->subDays($i);

                    $revenue = Payment::whereDate('payment_date', $date->toDateString())
                        ->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $date->format('M d'),
                        'date' => $date->format('Y-m-d'),
                        'day' => $date->format('D'),
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            case 'last_month':
                for ($i = 29; $i >= 0; $i--) {
                    $date = $now->copy()->subDays($i);

                    $revenue = Payment::whereDate('payment_date', $date->toDateString())
                        ->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $date->format('M d'),
                        'date' => $date->format('Y-m-d'),
                        'day' => $date->format('D'),
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            case 'last_6_months':
                for ($i = 5; $i >= 0; $i--) {
                    $month = $now->copy()->subMonths($i);
                    $startOfMonth = $month->copy()->startOfMonth();
                    $endOfMonth = $month->copy()->endOfMonth();

                    $revenue = Payment::whereBetween('payment_date', [
                        $startOfMonth->toDateString(),
                        $endOfMonth->toDateString()
                    ])->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $month->format('M Y'),
                        'monthShort' => $month->format('M'),
                        'date' => $month->format('Y-m'),
                        'year' => $month->format('Y'),
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            case 'last_year':
                for ($i = 11; $i >= 0; $i--) {
                    $month = $now->copy()->subMonths($i);
                    $startOfMonth = $month->copy()->startOfMonth();
                    $endOfMonth = $month->copy()->endOfMonth();

                    $revenue = Payment::whereBetween('payment_date', [
                        $startOfMonth->toDateString(),
                        $endOfMonth->toDateString()
                    ])->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $month->format('M Y'),
                        'monthShort' => $month->format('M'),
                        'date' => $month->format('Y-m'),
                        'year' => $month->format('Y'),
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            default:
                return $this->getRevenueByTimeRange('last_week');
        }

        return $data;
    }

    /**
     * Get student enrollments data by time range.
     * 
     * Supports: today, yesterday, last_week, last_month, last_6_months, last_year
     * Groups data by hour for today/yesterday, by date for week/month, by month for year
     * All queries are automatically filtered by branch_id via Global Scope.
     * 
     * @param string $timeRange One of: today, yesterday, last_week, last_month, last_6_months, last_year
     * @return array<int, array<string, mixed>>
     */
    public function getStudentEnrollmentsByTimeRange(string $timeRange = 'last_6_months'): array
    {
        $data = [];
        $now = Carbon::now();

        switch ($timeRange) {
            case 'today':
                // Group by hour for today
                $startOfDay = $now->copy()->startOfDay();
                
                for ($hour = 0; $hour < 24; $hour++) {
                    $hourStart = $startOfDay->copy()->addHours($hour);
                    $hourEnd = $hourStart->copy()->addHour()->subSecond();

                    $enrollments = Student::whereBetween('created_at', [
                        $hourStart->toDateTimeString(),
                        $hourEnd->toDateTimeString()
                    ])->count();

                    $data[] = [
                        'label' => $hourStart->format('g A'),
                        'date' => $hourStart->format('Y-m-d H:i:s'),
                        'hour' => $hour,
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'yesterday':
                // Group by hour for yesterday
                $yesterday = $now->copy()->subDay();
                $startOfYesterday = $yesterday->copy()->startOfDay();

                for ($hour = 0; $hour < 24; $hour++) {
                    $hourStart = $startOfYesterday->copy()->addHours($hour);
                    $hourEnd = $hourStart->copy()->addHour()->subSecond();

                    $enrollments = Student::whereBetween('created_at', [
                        $hourStart->toDateTimeString(),
                        $hourEnd->toDateTimeString()
                    ])->count();

                    $data[] = [
                        'label' => $hourStart->format('g A'),
                        'date' => $hourStart->format('Y-m-d H:i:s'),
                        'hour' => $hour,
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'last_week':
                // Group by date for last 7 days
                for ($i = 6; $i >= 0; $i--) {
                    $date = $now->copy()->subDays($i);
                    $dateStart = $date->copy()->startOfDay();
                    $dateEnd = $date->copy()->endOfDay();

                    $enrollments = Student::whereBetween('created_at', [
                        $dateStart->toDateTimeString(),
                        $dateEnd->toDateTimeString()
                    ])->count();

                    $data[] = [
                        'label' => $date->format('M d'),
                        'date' => $date->format('Y-m-d'),
                        'day' => $date->format('D'),
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'last_month':
                // Group by date for last 30 days
                for ($i = 29; $i >= 0; $i--) {
                    $date = $now->copy()->subDays($i);
                    $dateStart = $date->copy()->startOfDay();
                    $dateEnd = $date->copy()->endOfDay();

                    $enrollments = Student::whereBetween('created_at', [
                        $dateStart->toDateTimeString(),
                        $dateEnd->toDateTimeString()
                    ])->count();

                    $data[] = [
                        'label' => $date->format('M d'),
                        'date' => $date->format('Y-m-d'),
                        'day' => $date->format('D'),
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'last_6_months':
                // Group by month for last 6 months (default)
                for ($i = 5; $i >= 0; $i--) {
                    $month = $now->copy()->subMonths($i);
                    $startOfMonth = $month->copy()->startOfMonth();
                    $endOfMonth = $month->copy()->endOfMonth();

                    $enrollments = Student::whereBetween('created_at', [
                        $startOfMonth->toDateTimeString(),
                        $endOfMonth->toDateTimeString()
                    ])->count();

                    $data[] = [
                        'label' => $month->format('M Y'),
                        'monthShort' => $month->format('M'),
                        'date' => $month->format('Y-m'),
                        'year' => $month->format('Y'),
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'last_year':
                // Group by month for last 12 months
                for ($i = 11; $i >= 0; $i--) {
                    $month = $now->copy()->subMonths($i);
                    $startOfMonth = $month->copy()->startOfMonth();
                    $endOfMonth = $month->copy()->endOfMonth();

                    $enrollments = Student::whereBetween('created_at', [
                        $startOfMonth->toDateTimeString(),
                        $endOfMonth->toDateTimeString()
                    ])->count();

                    $data[] = [
                        'label' => $month->format('M Y'),
                        'monthShort' => $month->format('M'),
                        'date' => $month->format('Y-m'),
                        'year' => $month->format('Y'),
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            default:
                // Default to last_6_months
                return $this->getStudentEnrollmentsByTimeRange('last_6_months');
        }

        return $data;
    }
}

