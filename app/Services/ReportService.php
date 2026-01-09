<?php

namespace App\Services;

use App\Models\Branch;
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
}

