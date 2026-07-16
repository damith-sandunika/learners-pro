<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Payment;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Super Admin Service
 * 
 * Provides global statistics and aggregated data across all branches.
 * Only accessible to super admin users.
 * 
 * @package App\Services
 */
class SuperAdminService extends BaseService
{
    /**
     * Get global dashboard statistics.
     * 
     * Aggregates data from all branches for super admin dashboard.
     * 
     * @return array<string, mixed>
     */
    public function getGlobalStats(?int $branchId = null): array
    {
        $branchesQuery = Branch::withoutGlobalScopes();
        $studentsQuery = Student::withoutGlobalScopes();
        $paymentsQuery = Payment::withoutGlobalScopes();
        $todayRegistrationsQuery = Student::withoutGlobalScopes()->whereDate('created_at', today());
        $pendingPaymentsQuery = Student::withoutGlobalScopes()->where('balance', '>', 0);

        if ($branchId) {
            $branchesQuery->where('id', $branchId);
            $studentsQuery->where('branch_id', $branchId);
            $paymentsQuery->where('branch_id', $branchId);
            $todayRegistrationsQuery->where('branch_id', $branchId);
            $pendingPaymentsQuery->where('branch_id', $branchId);
        }

        $totalBranches = $branchesQuery->count();
        $totalStudents = $studentsQuery->count();
        $totalRevenue = $paymentsQuery->sum('amount');
        $todayRegistrations = $todayRegistrationsQuery->count();
        $pendingPayments = $pendingPaymentsQuery->sum('balance');

        $revenueLast30Days = $this->getRevenueLast30Days($branchId);
        $branchPerformance = $this->getBranchPerformance();

        return [
            'total_branches' => $totalBranches,
            'total_students' => $totalStudents,
            'total_revenue' => $totalRevenue,
            'today_registrations' => $todayRegistrations,
            'pending_payments' => $pendingPayments,
            'revenue_last_30_days' => $revenueLast30Days,
            'branch_performance' => $branchPerformance,
        ];
    }

    /**
     * Get revenue data for the last 30 days.
     * 
     * @return array<int, array<string, mixed>>
     */
    private function getRevenueLast30Days(?int $branchId = null): array
    {
        $revenueData = [];
        
        for ($i = 29; $i >= 0; $i--) {
            $date = today()->subDays($i);
            
            $query = Payment::withoutGlobalScopes()->whereDate('payment_date', $date);
            if ($branchId) {
                $query->where('branch_id', $branchId);
            }
            
            $amount = $query->sum('amount');
            
            $revenueData[] = [
                'date' => $date->format('M d'),
                'revenue' => (float) $amount,
            ];
        }
        
        return $revenueData;
    }

    /**
     * Get branch performance data for current month.
     * 
     * @return array<int, array<string, mixed>>
     */
    private function getBranchPerformance(): array
    {
        $currentMonth = now()->month;
        $currentYear = now()->year;

        // Get all branches
        $branches = Branch::withoutGlobalScopes()->get();

        $performance = [];

        foreach ($branches as $branch) {
            // Get student count for this branch
            $studentCount = Student::withoutGlobalScopes()
                ->where('branch_id', $branch->id)
                ->count();

            // Get revenue for current month for this branch
            $monthlyRevenue = Payment::withoutGlobalScopes()
                ->where('branch_id', $branch->id)
                ->whereYear('payment_date', $currentYear)
                ->whereMonth('payment_date', $currentMonth)
                ->sum('amount');

            $performance[] = [
                'branch_id' => $branch->id,
                'branch_name' => $branch->name,
                'student_count' => $studentCount,
                'monthly_revenue' => (float) $monthlyRevenue,
            ];
        }

        // Sort by revenue descending
        usort($performance, function ($a, $b) {
            return $b['monthly_revenue'] <=> $a['monthly_revenue'];
        });

        return $performance;
    }

    /**
     * Get monthly revenue for the last 6 months (all branches).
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

            $revenue = Payment::withoutGlobalScopes()
                ->whereBetween('payment_date', [$startOfMonth->toDateString(), $endOfMonth->toDateString()])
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
     * Get student enrollments per month for the last 6 months (all branches).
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

            $enrollments = Student::withoutGlobalScopes()
                ->whereBetween('created_at', [$startOfMonth->toDateTimeString(), $endOfMonth->toDateTimeString()])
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
     * Get revenue data by time range (all branches).
     * 
     * Supports: today, yesterday, last_week, last_month
     * Groups data by hour for today/yesterday, by date for last_week/last_month
     * Uses withoutGlobalScopes() to aggregate across all branches.
     * 
     * @param string $timeRange One of: today, yesterday, last_week, last_month
     * @return array<int, array<string, mixed>>
     */
    public function getRevenueByTimeRange(string $timeRange = 'last_week', ?int $branchId = null): array
    {
        $data = [];
        $now = Carbon::now();

        switch ($timeRange) {
            case 'today':
                $startOfDay = $now->copy()->startOfDay();

                for ($hour = 0; $hour < 24; $hour++) {
                    $hourStart = $startOfDay->copy()->addHours($hour);
                    $hourEnd = $hourStart->copy()->addHour()->subSecond();

                    $query = Payment::withoutGlobalScopes()
                        ->whereDate('payment_date', $now->toDateString())
                        ->whereBetween('created_at', [
                            $hourStart->toDateTimeString(),
                            $hourEnd->toDateTimeString()
                        ]);
                    
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $revenue = $query->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $hourStart->format('g A'), // e.g., "9 AM"
                        'date' => $hourStart->format('Y-m-d H:i:s'),
                        'hour' => $hour,
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            case 'yesterday':
                // Group by hour for yesterday using created_at (has time component)
                $yesterday = $now->copy()->subDay();
                $startOfYesterday = $yesterday->copy()->startOfDay();

                for ($hour = 0; $hour < 24; $hour++) {
                    $hourStart = $startOfYesterday->copy()->addHours($hour);
                    $hourEnd = $hourStart->copy()->addHour()->subSecond();

                    $query = Payment::withoutGlobalScopes()
                        ->whereDate('payment_date', $yesterday->toDateString())
                        ->whereBetween('created_at', [
                            $hourStart->toDateTimeString(),
                            $hourEnd->toDateTimeString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $revenue = $query->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $hourStart->format('g A'),
                        'date' => $hourStart->format('Y-m-d H:i:s'),
                        'hour' => $hour,
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            case 'last_week':
                // Group by date for last 7 days using payment_date (all branches)
                for ($i = 6; $i >= 0; $i--) {
                    $date = $now->copy()->subDays($i);

                    $query = Payment::withoutGlobalScopes()
                        ->whereDate('payment_date', $date->toDateString());
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $revenue = $query->sum('amount') ?? 0;

                    $data[] = [
                        'label' => $date->format('M d'), // e.g., "Jan 01"
                        'date' => $date->format('Y-m-d'),
                        'day' => $date->format('D'),
                        'revenue' => (float) $revenue,
                    ];
                }
                break;

            case 'last_month':
                for ($i = 29; $i >= 0; $i--) {
                    $date = $now->copy()->subDays($i);

                    $query = Payment::withoutGlobalScopes()
                        ->whereDate('payment_date', $date->toDateString());
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $revenue = $query->sum('amount') ?? 0;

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

                    $query = Payment::withoutGlobalScopes()
                        ->whereBetween('payment_date', [
                            $startOfMonth->toDateString(),
                            $endOfMonth->toDateString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $revenue = $query->sum('amount') ?? 0;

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

                    $query = Payment::withoutGlobalScopes()
                        ->whereBetween('payment_date', [
                            $startOfMonth->toDateString(),
                            $endOfMonth->toDateString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $revenue = $query->sum('amount') ?? 0;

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
                return $this->getRevenueByTimeRange('last_week', $branchId);
        }

        return $data;
    }

    /**
     * Get student enrollments data by time range (all branches).
     * 
     * Supports: today, yesterday, last_week, last_month, last_6_months, last_year
     * Groups data by hour for today/yesterday, by date for week/month, by month for year
     * Uses withoutGlobalScopes() to aggregate across all branches.
     * 
     * @param string $timeRange One of: today, yesterday, last_week, last_month, last_6_months, last_year
     * @return array<int, array<string, mixed>>
     */
    public function getStudentEnrollmentsByTimeRange(string $timeRange = 'last_6_months', ?int $branchId = null): array
    {
        $data = [];
        $now = Carbon::now();

        switch ($timeRange) {
            case 'today':
                $startOfDay = $now->copy()->startOfDay();
                for ($hour = 0; $hour < 24; $hour++) {
                    $hourStart = $startOfDay->copy()->addHours($hour);
                    $hourEnd = $hourStart->copy()->addHour()->subSecond();

                    $query = Student::withoutGlobalScopes()
                        ->whereBetween('created_at', [
                            $hourStart->toDateTimeString(),
                            $hourEnd->toDateTimeString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $enrollments = $query->count();

                    $data[] = [
                        'label' => $hourStart->format('g A'),
                        'date' => $hourStart->format('Y-m-d H:i:s'),
                        'hour' => $hour,
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'yesterday':
                $yesterday = $now->copy()->subDay();
                $startOfYesterday = $yesterday->copy()->startOfDay();

                for ($hour = 0; $hour < 24; $hour++) {
                    $hourStart = $startOfYesterday->copy()->addHours($hour);
                    $hourEnd = $hourStart->copy()->addHour()->subSecond();

                    $query = Student::withoutGlobalScopes()
                        ->whereBetween('created_at', [
                            $hourStart->toDateTimeString(),
                            $hourEnd->toDateTimeString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $enrollments = $query->count();

                    $data[] = [
                        'label' => $hourStart->format('g A'),
                        'date' => $hourStart->format('Y-m-d H:i:s'),
                        'hour' => $hour,
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'last_week':
                for ($i = 6; $i >= 0; $i--) {
                    $date = $now->copy()->subDays($i);
                    $dateStart = $date->copy()->startOfDay();
                    $dateEnd = $date->copy()->endOfDay();

                    $query = Student::withoutGlobalScopes()
                        ->whereBetween('created_at', [
                            $dateStart->toDateTimeString(),
                            $dateEnd->toDateTimeString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $enrollments = $query->count();

                    $data[] = [
                        'label' => $date->format('M d'),
                        'date' => $date->format('Y-m-d'),
                        'day' => $date->format('D'),
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'last_month':
                for ($i = 29; $i >= 0; $i--) {
                    $date = $now->copy()->subDays($i);
                    $dateStart = $date->copy()->startOfDay();
                    $dateEnd = $date->copy()->endOfDay();

                    $query = Student::withoutGlobalScopes()
                        ->whereBetween('created_at', [
                            $dateStart->toDateTimeString(),
                            $dateEnd->toDateTimeString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $enrollments = $query->count();

                    $data[] = [
                        'label' => $date->format('M d'),
                        'date' => $date->format('Y-m-d'),
                        'day' => $date->format('D'),
                        'enrollments' => (int) $enrollments,
                    ];
                }
                break;

            case 'last_6_months':
                for ($i = 5; $i >= 0; $i--) {
                    $month = $now->copy()->subMonths($i);
                    $startOfMonth = $month->copy()->startOfMonth();
                    $endOfMonth = $month->copy()->endOfMonth();

                    $query = Student::withoutGlobalScopes()
                        ->whereBetween('created_at', [
                            $startOfMonth->toDateTimeString(),
                            $endOfMonth->toDateTimeString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $enrollments = $query->count();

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
                for ($i = 11; $i >= 0; $i--) {
                    $month = $now->copy()->subMonths($i);
                    $startOfMonth = $month->copy()->startOfMonth();
                    $endOfMonth = $month->copy()->endOfMonth();

                    $query = Student::withoutGlobalScopes()
                        ->whereBetween('created_at', [
                            $startOfMonth->toDateTimeString(),
                            $endOfMonth->toDateTimeString()
                        ]);
                        
                    if ($branchId) {
                        $query->where('branch_id', $branchId);
                    }
                    
                    $enrollments = $query->count();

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
                return $this->getStudentEnrollmentsByTimeRange('last_6_months', $branchId);
        }

        return $data;
    }
}

