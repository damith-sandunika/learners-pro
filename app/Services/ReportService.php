<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\Expense;
use App\Models\Payment;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Support\Collection;

/**
 * Report Service
 * 
 * Handles all report generation logic including PDF reports.
 * All queries respect branch_id isolation via Global Scope.
 * 
 * @package App\Services
 */
class ReportService extends BaseService
{
    /**
     * Generate monthly revenue report data.
     * 
     * Calculates revenue by branch for a specific month.
     * Respects branch isolation - users can only see their branch data.
     * Super admins can see all branches.
     * 
     * @param int|null $year Year (defaults to current year)
     * @param int|null $month Month (defaults to current month)
     * @param int|null $branchId Specific branch ID (optional, for super admin)
     * @return array<string, mixed>
     */
    public function getMonthlyRevenueReport(?int $year = null, ?int $month = null, ?int $branchId = null): array
    {
        $user = $this->getUser();
        $year = $year ?? now()->year;
        $month = $month ?? now()->month;

        // If super admin and branchId is specified, get that branch's data
        // Otherwise, use Global Scope to filter by user's branch
        $query = Payment::whereYear('payment_date', $year)
            ->whereMonth('payment_date', $month);

        // If super admin wants specific branch data
        if ($user->isSuperAdmin() && $branchId !== null) {
            $query->where('branch_id', $branchId);
        }
        // Otherwise, Global Scope handles branch filtering automatically

        $payments = $query->with('branch')->get();

        // Group by branch
        $branchRevenue = [];
        $totalRevenue = 0;
        $totalPayments = 0;

        foreach ($payments as $payment) {
            $branchName = $payment->branch->name ?? 'Unknown';
            
            if (!isset($branchRevenue[$branchName])) {
                $branchRevenue[$branchName] = [
                    'name' => $branchName,
                    'revenue' => 0,
                    'payment_count' => 0,
                ];
            }

            $branchRevenue[$branchName]['revenue'] += $payment->amount;
            $branchRevenue[$branchName]['payment_count']++;
            $totalRevenue += $payment->amount;
            $totalPayments++;
        }

        return [
            'year' => $year,
            'month' => $month,
            'month_name' => Carbon::create($year, $month, 1)->format('F'),
            'branch_revenue' => array_values($branchRevenue),
            'total_revenue' => $totalRevenue,
            'total_payments' => $totalPayments,
            'generated_at' => now(),
        ];
    }

    /**
     * Get student profile data for PDF export.
     * 
     * Includes student information, payment history, and training progress.
     * Global Scope ensures user can only access their branch's students.
     * 
     * @param int $studentId
     * @return array<string, mixed>
     */
    public function getStudentProfileData(int $studentId): array
    {
        // Global Scope ensures this student belongs to user's branch
        $student = Student::with(['branch', 'payments' => function ($query) {
            $query->orderBy('payment_date', 'desc');
        }])->findOrFail($studentId);

        // Get practical sessions for training progress
        $sessions = \App\Models\PracticalSession::where('student_id', $studentId)
            ->with(['vehicle', 'instructor'])
            ->orderBy('session_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->get();

        // Calculate training statistics
        $totalSessions = $sessions->count();
        $completedSessions = $sessions->where('status', 'Completed')->count();
        $attendedSessions = $sessions->where('is_present', true)->count();

        return [
            'student' => $student,
            'payments' => $student->payments,
            'sessions' => $sessions,
            'statistics' => [
                'total_sessions' => $totalSessions,
                'completed_sessions' => $completedSessions,
                'attended_sessions' => $attendedSessions,
                'attendance_rate' => $totalSessions > 0 ? round(($attendedSessions / $totalSessions) * 100, 2) : 0,
            ],
            'generated_at' => now(),
        ];
    }

    /**
     * Get comprehensive report data for analytics page.
     * 
     * @param string $dateFrom
     * @param string $dateTo
     * @param int|null $branchId
     * @return array<string, mixed>
     */
    public function getComprehensiveReport(string $dateFrom, string $dateTo, ?int $branchId = null): array
    {
        $user = $this->getUser();
        $startDate = \Carbon\Carbon::parse($dateFrom)->startOfDay();
        $endDate = \Carbon\Carbon::parse($dateTo)->endOfDay();

        // Financial Summary
        $paymentsQuery = Payment::whereBetween('payment_date', [$startDate, $endDate]);
        $expensesQuery = Expense::whereBetween('expense_date', [$startDate, $endDate]);

        if ($user->isSuperAdmin() && $branchId !== null) {
            $paymentsQuery->where('branch_id', $branchId);
            $expensesQuery->where('branch_id', $branchId);
        }

        $totalIncome = $paymentsQuery->sum('amount') ?? 0;
        $totalExpenses = $expensesQuery->sum('amount') ?? 0;
        $netProfit = $totalIncome - $totalExpenses;

        // Daily income for chart
        $dailyIncome = Payment::whereBetween('payment_date', [$startDate, $endDate])
            ->when($user->isSuperAdmin() && $branchId !== null, fn($q) => $q->where('branch_id', $branchId))
            ->selectRaw('DATE(payment_date) as date, SUM(amount) as total')
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(fn($item) => [
                'date' => $item->date,
                'income' => (float) $item->total,
            ]);

        // Student Performance (Exam Pass/Fail Ratio)
        $quizResultsQuery = \App\Models\QuizResult::whereBetween('completed_at', [$startDate, $endDate])
            ->with(['student', 'student.branch']);

        if ($user->isSuperAdmin() && $branchId !== null) {
            $quizResultsQuery->whereHas('student', fn($q) => $q->where('branch_id', $branchId));
        }

        $quizResults = $quizResultsQuery->get();
        $totalExams = $quizResults->count();
        $passedExams = $quizResults->filter(fn($r) => $r->isPassed())->count();
        $failedExams = $totalExams - $passedExams;

        // Performance by instructor
        $performanceByInstructor = \App\Models\PracticalSession::whereBetween('session_date', [$startDate, $endDate])
            ->whereHas('student.quizResults', function($q) use ($startDate, $endDate) {
                $q->whereBetween('completed_at', [$startDate, $endDate]);
            })
            ->when($user->isSuperAdmin() && $branchId !== null, fn($q) => $q->where('branch_id', $branchId))
            ->with(['instructor', 'student.quizResults' => function($q) use ($startDate, $endDate) {
                $q->whereBetween('completed_at', [$startDate, $endDate]);
            }])
            ->get()
            ->groupBy('instructor_id')
            ->map(function($sessions, $instructorId) {
                $instructor = $sessions->first()->instructor;
                $allResults = $sessions->flatMap(fn($s) => $s->student->quizResults);
                $total = $allResults->count();
                $passed = $allResults->filter(fn($r) => $r->isPassed())->count();
                
                return [
                    'instructor_id' => $instructorId,
                    'instructor_name' => $instructor->name ?? 'Unknown',
                    'total_exams' => $total,
                    'passed' => $passed,
                    'failed' => $total - $passed,
                    'pass_rate' => $total > 0 ? round(($passed / $total) * 100, 2) : 0,
                ];
            })
            ->values();

        // Vehicle Costs Breakdown
        $vehicleCosts = Expense::whereBetween('expense_date', [$startDate, $endDate])
            ->whereIn('category', ['Fuel', 'Maintenance', 'Service'])
            ->when($user->isSuperAdmin() && $branchId !== null, fn($q) => $q->where('branch_id', $branchId))
            ->with('vehicle')
            ->get()
            ->groupBy('vehicle_id')
            ->map(function($expenses, $vehicleId) {
                $vehicle = $expenses->first()->vehicle;
                $fuelCosts = $expenses->where('category', 'Fuel')->sum('amount');
                $maintenanceCosts = $expenses->whereIn('category', ['Maintenance', 'Service'])->sum('amount');
                
                return [
                    'vehicle_id' => $vehicleId,
                    'vehicle_number' => $vehicle->vehicle_number ?? 'Unknown',
                    'vehicle_model' => $vehicle->model ?? 'Unknown',
                    'fuel_costs' => $fuelCosts,
                    'maintenance_costs' => $maintenanceCosts,
                    'total_costs' => $fuelCosts + $maintenanceCosts,
                ];
            })
            ->sortByDesc('total_costs')
            ->values();

        // Outstanding Balances (Students with >50% pending)
        $studentsQuery = Student::with('branch');
        
        if ($user->isSuperAdmin() && $branchId !== null) {
            $studentsQuery->where('branch_id', $branchId);
        }

        $outstandingBalances = $studentsQuery->get()
            ->map(function($student) {
                $packagePrice = $student->package_price ?? 0;
                $paidAmount = $student->paid_amount ?? 0;
                $balance = $student->balance ?? 0;
                $percentagePending = $packagePrice > 0 ? ($balance / $packagePrice) * 100 : 0;
                
                return [
                    'student_id' => $student->id,
                    'student_name' => $student->full_name,
                    'nic' => $student->nic,
                    'phone' => $student->phone,
                    'package_price' => $packagePrice,
                    'paid_amount' => $paidAmount,
                    'balance' => $balance,
                    'percentage_pending' => round($percentagePending, 2),
                    'branch_name' => $student->branch->name ?? 'Unknown',
                ];
            })
            ->filter(fn($s) => $s['percentage_pending'] > 50)
            ->sortByDesc('percentage_pending')
            ->values();

        return [
            'financial_summary' => [
                'total_income' => $totalIncome,
                'total_expenses' => $totalExpenses,
                'net_profit' => $netProfit,
                'daily_income' => $dailyIncome,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
            ],
            'student_performance' => [
                'total_exams' => $totalExams,
                'passed' => $passedExams,
                'failed' => $failedExams,
                'pass_rate' => $totalExams > 0 ? round(($passedExams / $totalExams) * 100, 2) : 0,
                'by_instructor' => $performanceByInstructor,
            ],
            'vehicle_costs' => $vehicleCosts,
            'outstanding_balances' => $outstandingBalances,
        ];
    }
}

