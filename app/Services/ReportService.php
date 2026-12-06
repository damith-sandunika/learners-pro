<?php

namespace App\Services;

use App\Actions\Reports\GetComprehensiveReportAction;
use App\Models\Payment;
use App\Models\PracticalSession;
use App\Models\Student;
use Carbon\Carbon;

class ReportService extends BaseService
{
    public function getMonthlyRevenueReport(?int $year = null, ?int $month = null, ?int $branchId = null): array
    {
        $user = $this->getUser();
        $year ??= now()->year;
        $month ??= now()->month;

        $query = Payment::whereYear('payment_date', $year)
            ->whereMonth('payment_date', $month)
            ->when($user->isSaasAdmin() && $branchId !== null, fn ($q) => $q->where('branch_id', $branchId))
            ->with('branch:id,name');

        $branchRevenue = [];
        $totalRevenue = 0;
        $totalPayments = 0;

        $query->chunk(200, function ($payments) use (&$branchRevenue, &$totalRevenue, &$totalPayments) {
            foreach ($payments as $payment) {
                $branchName = $payment->branch->name ?? 'Unknown';
                $branchRevenue[$branchName] ??= ['name' => $branchName, 'revenue' => 0, 'payment_count' => 0];
                $branchRevenue[$branchName]['revenue'] += $payment->amount;
                $branchRevenue[$branchName]['payment_count']++;
                $totalRevenue += $payment->amount;
                $totalPayments++;
            }
        });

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

    public function getStudentProfileData(int $studentId): array
    {
        $student = Student::with(['branch', 'payments' => fn ($q) => $q->orderBy('payment_date', 'desc')])
            ->findOrFail($studentId);

        $sessions = PracticalSession::where('student_id', $studentId)
            ->with(['vehicle', 'instructor'])
            ->orderBy('session_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->get();

        $totalSessions = $sessions->count();
        $attendedSessions = $sessions->where('is_present', true)->count();

        return [
            'student' => $student,
            'payments' => $student->payments,
            'sessions' => $sessions,
            'statistics' => [
                'total_sessions' => $totalSessions,
                'completed_sessions' => $sessions->where('status', 'Completed')->count(),
                'attended_sessions' => $attendedSessions,
                'attendance_rate' => $totalSessions > 0 ? round(($attendedSessions / $totalSessions) * 100, 2) : 0,
            ],
            'generated_at' => now(),
        ];
    }

    public function getComprehensiveReport(string $dateFrom, string $dateTo, ?int $branchId = null): array
    {
        return app(GetComprehensiveReportAction::class)->execute($dateFrom, $dateTo, $branchId);
    }
}
